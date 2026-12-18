---
title: "CHAPTER 4 — Kho lưu trữ container"
---

# CHAPTER 4 — Kho lưu trữ container

Trong khi Kubernetes bắt đầu thâm nhập vào thế giới khối lượng công việc không trạng thái, thì việc chạy các dịch vụ có trạng thái ngày càng trở nên phổ biến. Ngay cả các khối lượng công việc trạng thái phức tạp như cơ sở dữ liệu và hàng đợi tin nhắn cũng đang tìm đường đến các cụm Kubernetes. Để hỗ trợ những khối lượng công việc này, Kubernetes cần cung cấp khả năng lưu trữ ngoài các tùy chọn phù du. Cụ thể là các hệ thống có thể tăng cường khả năng phục hồi và tính sẵn sàng khi đối mặt với nhiều sự kiện khác nhau, chẳng hạn như sự cố ứng dụng hoặc khối lượng công việc được lên lịch lại sang một máy chủ khác. Trong chương này, chúng ta sẽ khám phá cách nền tảng của chúng tôi có thể cung cấp dịch vụ lưu trữ cho các ứng dụng. Chúng ta sẽ bắt đầu bằng cách đề cập đến các mối quan tâm chính về tính bền vững của ứng dụng và kỳ vọng của hệ thống lưu trữ trước khi chuyển sang giải quyết các nguyên tắc lưu trữ cơ bản có sẵn trong Kubernetes. Khi chúng tôi có nhu cầu lưu trữ nâng cao hơn, chúng tôi sẽ xem xét Giao diện lưu trữ vùng chứa (CSI), cho phép chúng tôi tích hợp với các nhà cung cấp lưu trữ khác nhau. Cuối cùng, chúng ta sẽ khám phá cách sử dụng trình cắm CSI để cung cấp bộ nhớ tự phục vụ cho các ứng dụng của mình.

Bản thân lưu trữ là một chủ đề rộng lớn. Mục đích của chúng tôi là cung cấp cho bạn thông tin vừa đủ để đưa ra quyết định sáng suốt về dung lượng lưu trữ mà bạn có thể cung cấp cho khối lượng công việc.  Nếu lưu trữ không phải là kiến thức nền tảng của bạn, chúng tôi khuyên bạn nên xem xét kỹ các khái niệm này với nhóm cơ sở hạ tầng/lưu trữ của mình. Kubernetes không phủ nhận nhu cầu về chuyên môn lưu trữ trong tổ chức của bạn!

## Cân nhắc về việc lưu trữ

Trước khi đi vào các mẫu và tùy chọn lưu trữ Kubernetes, chúng ta nên lùi lại một bước và phân tích một số cân nhắc chính xung quanh nhu cầu lưu trữ tiềm năng.  Ở cấp độ cơ sở hạ tầng và ứng dụng, điều quan trọng là phải suy nghĩ kỹ các yêu cầu sau.

- Chế độ truy cập
- Mở rộng khối lượng
- Cung cấp động
- Sao lưu và phục hồi
- Khối, tập tin và lưu trữ đối tượng
- Dữ liệu tạm thời
- Lựa chọn nhà cung cấp

### Chế độ truy cập

Có ba chế độ truy cập có thể được hỗ trợ cho các ứng dụng:

*ReadWriteOnce (RWO)*

Một Pod duy nhất có thể đọc và ghi vào ổ đĩa.

*ReadOnlyMany (ROX)*

Nhiều Pod có thể đọc âm lượng.

*ReadWriteMany (RWX)*

Nhiều Pod có thể đọc và ghi vào ổ đĩa.

Đối với các ứng dụng gốc trên đám mây, RWO cho đến nay là mẫu phổ biến nhất. Khi tận dụng các nhà cung cấp phổ biến như Amazon Elastic Block Storage (EBS) hoặc Azure Disk Storage, bạn bị giới hạn ở RWO vì đĩa chỉ có thể được gắn vào một nút. Mặc dù giới hạn này có vẻ có vấn đề, nhưng hầu hết các ứng dụng gốc trên nền tảng đám mây đều hoạt động tốt nhất với loại bộ nhớ này, nơi ổ đĩa là của riêng họ và cung cấp khả năng đọc/ghi hiệu suất cao.

Nhiều khi chúng tôi nhận thấy các ứng dụng cũ có yêu cầu về RWX.  Thông thường, chúng được xây dựng để đảm nhận quyền truy cập vào hệ thống tệp mạng (NFS). Khi các dịch vụ cần chia sẻ trạng thái, thường có các giải pháp tinh tế hơn việc chia sẻ dữ liệu qua NFS;  ví dụ: việc sử dụng hàng đợi tin nhắn hoặc cơ sở dữ liệu. Ngoài ra, nếu một ứng dụng muốn chia sẻ dữ liệu, tốt nhất nên hiển thị dữ liệu này qua API thay vì cấp quyền truy cập vào hệ thống tệp của nó. Điều này đôi khi khiến nhiều trường hợp sử dụng RWX bị nghi ngờ. Trừ khi NFS là lựa chọn thiết kế chính xác, các nhóm nền tảng có thể phải đối mặt với sự lựa chọn khó khăn về việc cung cấp bộ lưu trữ tương thích với RWX hay yêu cầu các nhà phát triển của họ kiến trúc lại các ứng dụng.  Nếu yêu cầu hỗ trợ ROX hoặc RWX là cần thiết thì có một số nhà cung cấp có thể được tích hợp, chẳng hạn như Amazon Elastic File System (EFS) và Azure File Share.

### Mở rộng âm lượng

Theo thời gian, một ứng dụng có thể bắt đầu lấp đầy dung lượng của nó. Điều này có thể đặt ra một thách thức vì việc thay thế ổ đĩa bằng ổ đĩa lớn hơn sẽ yêu cầu di chuyển dữ liệu.  Một giải pháp cho vấn đề này là hỗ trợ mở rộng âm lượng. Từ quan điểm của một nhà điều phối vùng chứa như Kubernetes, việc này bao gồm một số bước:

1. Yêu cầu bộ nhớ bổ sung từ người điều phối (ví dụ: thông qua PersistentVolume- Claim).
2. Mở rộng kích thước của ổ đĩa thông qua nhà cung cấp dịch vụ lưu trữ.
3. Mở rộng hệ thống tập tin để tận dụng dung lượng lớn hơn.

Sau khi hoàn thành, Pod sẽ có quyền truy cập vào không gian bổ sung. Tính năng này phụ thuộc vào sự lựa chọn phụ trợ lưu trữ của chúng tôi và liệu việc tích hợp trong Kubernetes có thể tạo điều kiện thuận lợi cho các bước trước đó hay không.  Chúng ta sẽ khám phá một ví dụ về việc mở rộng khối lượng ở phần sau của chương này.

## Cung cấp số lượng

Có hai mô hình cung cấp có sẵn cho bạn: cung cấp động và tĩnh. Việc cung cấp tĩnh giả định khối lượng được tạo trên các nút để Kubernetes tiêu thụ. Cung cấp động là khi trình điều khiển chạy trong cụm và có thể đáp ứng yêu cầu lưu trữ của khối lượng công việc bằng cách trao đổi với nhà cung cấp lưu trữ. Trong số hai mô hình này, việc cung cấp động, khi có thể, được ưu tiên hơn. Thông thường, việc lựa chọn giữa hai điều này phụ thuộc vào việc liệu hệ thống lưu trữ cơ bản của bạn có trình điều khiển tương thích cho Kubernetes hay không. Chúng ta sẽ đi sâu vào các trình điều khiển này ở phần sau của chương này. **Sao lưu và phục hồi** Sao lưu là một trong những khía cạnh phức tạp nhất của việc lưu trữ, đặc biệt khi yêu cầu khôi phục tự động. Nói chung, bản sao lưu là bản sao dữ liệu được lưu trữ để sử dụng trong trường hợp mất dữ liệu. Thông thường, chúng tôi cân bằng các chiến lược sao lưu với sự đảm bảo về tính khả dụng của hệ thống lưu trữ của chúng tôi. Ví dụ: mặc dù việc sao lưu luôn quan trọng nhưng chúng ít quan trọng hơn khi hệ thống lưu trữ của chúng tôi có bảo đảm sao chép trong đó việc mất phần cứng sẽ *không* dẫn đến mất dữ liệu. Một cân nhắc khác là các ứng dụng có thể yêu cầu các quy trình khác nhau để tạo điều kiện thuận lợi cho việc sao lưu và khôi phục. Ý tưởng rằng chúng ta có thể sao lưu toàn bộ cụm và khôi phục nó bất kỳ lúc nào thường là một triển vọng ngây thơ hoặc ít nhất là một triển vọng đòi hỏi rất nhiều nỗ lực kỹ thuật để đạt được.

**Storage Considerations** **|** **81**

Quyết định ai sẽ chịu trách nhiệm sao lưu và phục hồi ứng dụng có thể là một trong những cuộc tranh luận đầy thách thức nhất trong một tổ chức.  Có thể cho rằng, việc cung cấp các tính năng khôi phục dưới dạng dịch vụ nền tảng có thể là một điều “thật tuyệt khi có”. Tuy nhiên, nó có thể làm rách các đường nối khi chúng ta gặp phải sự phức tạp dành riêng cho ứng dụng—ví dụ: khi một ứng dụng không thể khởi động lại và cần thực hiện các hành động mà chỉ nhà phát triển mới biết. Một trong những giải pháp sao lưu phổ biến nhất cho cả trạng thái ứng dụng và trạng thái Kubernetes là Project Velero.  Velero có thể sao lưu các đối tượng Kubernetes nếu bạn muốn di chuyển hoặc khôi phục chúng trên các cụm.  Ngoài ra, Velero hỗ trợ lập lịch chụp nhanh khối lượng. Khi tìm hiểu sâu hơn về chụp nhanh số lượng lớn trong chương này, chúng ta sẽ biết rằng khả năng lên lịch và quản lý ảnh chụp nhanh *không* được chúng tôi quan tâm. Hơn nữa, chúng ta thường được cung cấp các tính năng chụp nhanh nguyên thủy nhưng cần xác định luồng điều phối xung quanh chúng. Cuối cùng, Velero hỗ trợ các hook sao lưu và khôi phục. Những điều này cho phép chúng tôi chạy các lệnh trong vùng chứa trước khi thực hiện sao lưu hoặc khôi phục. Ví dụ: một số ứng dụng có thể yêu cầu dừng lưu lượng truy cập hoặc kích hoạt xóa trước khi thực hiện sao lưu. Điều này được thực hiện bằng cách sử dụng móc trong Velero.

### Chặn thiết bị cũng như lưu trữ tệp và đối tượng

Các loại bộ lưu trữ mà ứng dụng của chúng tôi mong đợi là chìa khóa để chọn bộ lưu trữ cơ bản và tích hợp Kubernetes phù hợp.  Loại lưu trữ phổ biến nhất được các ứng dụng sử dụng là lưu trữ tệp. Bộ lưu trữ tệp là một thiết bị khối có hệ thống tệp ở trên cùng. Điều này cho phép các ứng dụng ghi vào tệp theo cách chúng ta quen thuộc trên bất kỳ hệ điều hành nào.

Bên dưới một hệ thống tập tin là một thiết bị khối. Thay vì thiết lập một hệ thống tập tin ở trên cùng, chúng tôi có thể cung cấp thiết bị sao cho các ứng dụng có thể giao tiếp trực tiếp với khối thô.  Hệ thống tập tin vốn đã bổ sung thêm chi phí cho việc ghi dữ liệu.  Trong quá trình phát triển phần mềm hiện đại, việc quan tâm đến chi phí hệ thống tập tin là khá hiếm. Tuy nhiên, nếu trường hợp sử dụng của bạn đảm bảo sự tương tác trực tiếp với các thiết bị khối thô thì đây là điều mà một số hệ thống lưu trữ nhất định có thể hỗ trợ. Loại lưu trữ cuối cùng là lưu trữ đối tượng. Lưu trữ đối tượng khác với các tệp theo nghĩa là không có hệ thống phân cấp thông thường. Lưu trữ đối tượng cho phép các nhà phát triển lấy dữ liệu phi cấu trúc, đặt cho nó một mã định danh duy nhất, thêm một số siêu dữ liệu xung quanh nó và lưu trữ nó.  Các cửa hàng đối tượng của nhà cung cấp đám mây như Amazon S3 đã trở thành địa điểm phổ biến để các tổ chức lưu trữ hình ảnh, tệp nhị phân, v.v. Sự phổ biến này đã được tăng tốc nhờ API web đầy đủ tính năng và kiểm soát truy cập. Các kho lưu trữ đối tượng *thường được tương tác nhất* từ chính ứng dụng, nơi ứng dụng sử dụng thư viện để xác thực và tương tác với nhà cung cấp.  Do có ít tiêu chuẩn hóa hơn xung quanh các giao diện để tương tác với các cửa hàng đối tượng nên ít phổ biến hơn khi thấy chúng được tích hợp dưới dạng dịch vụ nền tảng mà các ứng dụng có thể tương tác một cách minh bạch.

### Dữ liệu phù du

Mặc dù việc lưu trữ có thể ngụ ý mức độ bền bỉ vượt quá vòng đời của Pod, nhưng vẫn có những trường hợp sử dụng hợp lệ để hỗ trợ việc sử dụng dữ liệu tạm thời. Theo mặc định, các vùng chứa ghi vào hệ thống tệp của riêng chúng sẽ sử dụng bộ nhớ tạm thời. Nếu vùng chứa khởi động lại, bộ nhớ này sẽ bị mất.  Loại ổ đĩa trốngDir có sẵn để lưu trữ tạm thời có khả năng phục hồi khi khởi động lại.  Điều này không chỉ có khả năng phục hồi khi khởi động lại vùng chứa mà còn có thể được sử dụng để chia sẻ tệp giữa các vùng chứa trong cùng một Pod. Rủi ro lớn nhất với dữ liệu tạm thời là đảm bảo Pod của bạn không tiêu tốn quá nhiều dung lượng lưu trữ của máy chủ.  Mặc dù những con số như 4Gi mỗi Pod có vẻ không nhiều, nhưng hãy xem xét một nút có thể chạy hàng trăm, trong một số trường hợp là hàng nghìn Pod. Kubernetes hỗ trợ khả năng giới hạn lượng lưu trữ tạm thời tích lũy có sẵn cho các Pod trong Không gian tên.  Cấu hình của những mối quan tâm này được đề cập trong Chương 12.

### Chọn nhà cung cấp dịch vụ lưu trữ

Không thiếu các nhà cung cấp lưu trữ có sẵn cho bạn. Các tùy chọn trải dài từ các giải pháp lưu trữ mà bạn có thể tự quản lý như Ceph đến các hệ thống được quản lý hoàn toàn như Google Persistent Disk hoặc Amazon Elastic Block Store. Sự khác biệt trong các lựa chọn vượt xa phạm vi của cuốn sách này. Tuy nhiên, chúng tôi khuyên bạn nên hiểu rõ khả năng của hệ thống lưu trữ cũng như khả năng nào trong số đó có thể dễ dàng tích hợp với Kubernetes. Điều này sẽ đưa ra quan điểm về mức độ một giải pháp có thể đáp ứng các yêu cầu ứng dụng của bạn so với giải pháp khác. Ngoài ra, trong trường hợp bạn có thể đang quản lý hệ thống lưu trữ của riêng mình, hãy cân nhắc sử dụng thứ gì đó mà bạn có kinh nghiệm vận hành khi có thể. Việc giới thiệu Kubernetes cùng với hệ thống lưu trữ mới sẽ làm tăng thêm nhiều hoạt động phức tạp mới cho tổ chức của bạn.

## Kubernetes lưu trữ nguyên thủy

Ngay lập tức, Kubernetes cung cấp nhiều nguyên hàm để hỗ trợ lưu trữ khối lượng công việc. Những nguyên thủy này cung cấp các khối xây dựng mà chúng tôi sẽ sử dụng để cung cấp các giải pháp lưu trữ phức tạp. Trong phần này, chúng ta sẽ đề cập đến PersistentVolumes, Persistent- VolumeClaims và StorageClass bằng cách sử dụng một ví dụ về phân bổ dung lượng lưu trữ được cung cấp trước nhanh chóng cho các vùng chứa.

### Khối lượng và yêu cầu liên tục

Khối lượng và xác nhận quyền sở hữu nằm ở nền tảng lưu trữ trong Kubernetes. Chúng được hiển thị bằng cách sử dụng API PersistentVolume và PersistentVolumeClaim.  Tài nguyên Persis-tentVolume đại diện cho một khối lượng lưu trữ được Kubernetes biết đến. Giả sử quản trị viên đã chuẩn bị một nút để cung cấp 30Gi dung lượng lưu trữ nhanh, trên máy chủ. Giả sử quản trị viên đã cung cấp bộ lưu trữ này tại  */mnt/fast-disk/pod-0*.  ĐẾN

**Kubernetes Storage Primitives** **|** **83** thể hiện khối lượng này trong Kubernetes, sau đó quản trị viên có thể tạo một đối tượng Persistent- Volume:

```
apiVersion: v1
kind: PersistentVolume
metadata:
  name: pv0
spec:
  capacity:
    storage: 30Gi
  volumeMode: Filesystem
  accessModes:
  - ReadWriteOnce
  storageClassName: local-storage
  local:
    path: /mnt/fast-disk/pod-0
  nodeAffinity:
    required:
      nodeSelectorTerms:
      - matchExpressions:
        - key: kubernetes.io/hostname
          operator: In
          values:
          - test-w
```

Dung lượng lưu trữ có sẵn trong ổ đĩa này.  Được sử dụng để xác định xem một yêu cầu có thể liên kết với tập này hay không.

Chỉ định xem ổ đĩa là thiết bị khối hay hệ thống tập tin.

Chỉ định chế độ truy cập của ổ đĩa. Bao gồm `ReadWriteOnce`, `ReadMany` và

```
ReadWriteMany.
```

Liên kết khối lượng này với một lớp lưu trữ. Được sử dụng để ghép một yêu cầu cuối cùng cho tập này.

Xác định nút nào mà tập đĩa này sẽ được liên kết với.

Như bạn có thể thấy, PersistentVolume chứa các chi tiết xung quanh việc triển khai ổ đĩa.  Để cung cấp thêm một lớp trừu tượng, PersistentVolumeClaim được giới thiệu, liên kết với một khối lượng thích hợp dựa trên yêu cầu của nó.  Thông thường nhất, điều này sẽ được nhóm ứng dụng xác định, thêm vào Không gian tên của họ và được tham chiếu từ Pod của họ:

```
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: pvc0
spec:
  storageClassName: local-storage
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 30Gi
---
apiVersion: v1
kind: Pod
metadata:
  name: task-pv-pod
spec:
  volumes:
    - name: fast-disk
      persistentVolumeClaim:
        claimName: pvc0
  containers:
    - name: ml-processer
      image: ml-processer-image
      volumeMounts:
        - mountPath: "/var/lib/db"
          name: fast-disk
```

Kiểm tra ổ đĩa thuộc lớp `local-storage` với chế độ truy cập `ReadWriteOnce`.

Liên kết với một ổ đĩa có >=`30Gi` dung lượng lưu trữ.

Tuyên bố Pod này là đối tượng sử dụng PersistentVolumeClaim.

Dựa trên cài đặt `nodeAffinity` của PersistentVolume, Pod sẽ tự động được lên lịch trên máy chủ có ổ đĩa này. Không có yêu cầu cấu hình mối quan hệ bổ sung nào từ nhà phát triển.

Quá trình này đã thể hiện một quy trình rất thủ công về cách quản trị viên có thể cung cấp bộ lưu trữ này cho nhà phát triển. Chúng tôi gọi điều này là cung cấp tĩnh. Với khả năng tự động hóa thích hợp, đây có thể là một cách hữu hiệu để hiển thị đĩa nhanh trên máy chủ cho Pod. Ví dụ: Nhà cung cấp tĩnh khối lượng liên tục cục bộ có thể được triển khai cho

**Kubernetes Storage Primitives** **|** **85** cluster để phát hiện bộ nhớ được phân bổ trước và tự động hiển thị nó dưới dạng PersistentVolumes. Nó cũng cung cấp một số khả năng quản lý vòng đời như xóa dữ liệu khi hủy PersistentVolumeClaim.

Có nhiều cách để có được bộ nhớ cục bộ có thể khiến bạn rơi vào tình trạng tồi tệ.  Ví dụ: có vẻ hấp dẫn khi cho phép các nhà phát triển sử dụng HostPath thay vì cần cung cấp trước bộ nhớ cục bộ. `hostPath` cho phép bạn chỉ định đường dẫn trên máy chủ để liên kết thay vì phải sử dụng PersistentVolume và Persis-tentVolumeClaim.  Đây có thể là một rủi ro bảo mật rất lớn vì nó cho phép các nhà phát triển liên kết với các thư mục trên máy chủ, điều này có thể có tác động tiêu cực đến máy chủ và các Pod khác.  Nếu bạn mong muốn cung cấp cho nhà phát triển bộ nhớ tạm thời có thể chịu được việc khởi động lại Pod nhưng Pod không bị xóa hoặc chuyển sang nút khác, bạn có thể sử dụng EmptyDir. Điều này sẽ phân bổ dung lượng lưu trữ trong hệ thống tệp do Kube quản lý và minh bạch đối với Pod. **Lớp lưu trữ** Trong nhiều môi trường, việc mong đợi các nút được chuẩn bị trước về đĩa và ổ đĩa là không thực tế.  Những trường hợp này thường đảm bảo việc cung cấp động, trong đó khối lượng có thể được cung cấp dựa trên nhu cầu xác nhận quyền sở hữu của chúng tôi. Để tạo điều kiện thuận lợi cho mô hình này, chúng tôi có thể cung cấp các lớp lưu trữ cho các nhà phát triển của mình.  Chúng được xác định bằng API StorageClass. Giả sử cụm của bạn chạy trong AWS và bạn muốn cung cấp khối lượng EBS cho Pod một cách linh hoạt, bạn có thể thêm StorageClass sau:

```
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: ebs-standard
  annotations:
    storageclass.kubernetes.io/is-default-class: true
provisioner: kubernetes.io/aws-ebs
parameters:
  type: io2
  iopsPerGB: "17"
  fsType: ext4
```

Tên của StorageClass có thể được tham chiếu từ các xác nhận quyền sở hữu.

Đặt StorageClass này làm mặc định. Nếu yêu cầu không chỉ định một lớp thì lớp này sẽ được sử dụng.

Sử dụng trình cung cấp `aws-ebs` để tạo các tập dựa trên xác nhận quyền sở hữu.

Cấu hình dành riêng cho nhà cung cấp để biết cách cung cấp số lượng.

Bạn có thể cung cấp nhiều tùy chọn lưu trữ khác nhau cho nhà phát triển bằng cách cung cấp nhiều Lớp lưu trữ. Điều này bao gồm việc hỗ trợ nhiều nhà cung cấp trong một cụm duy nhất — ví dụ: chạy Ceph cùng với VMware vSAN. Ngoài ra, bạn có thể cung cấp các cấp dung lượng lưu trữ khác nhau thông qua cùng một nhà cung cấp. Một ví dụ là cung cấp dung lượng lưu trữ rẻ hơn cùng với các tùy chọn đắt tiền hơn. Thật không may, Kubernetes thiếu các biện pháp kiểm soát chi tiết để giới hạn những lớp mà nhà phát triển có thể yêu cầu. Kiểm soát có thể được thực hiện dưới dạng xác nhận kiểm soát nhập học, được đề cập trong Chương 8. Kubernetes cung cấp nhiều nhà cung cấp khác nhau bao gồm AWS EBS, Glusterfs, GCE PD, Ceph RBD, v.v. Trong lịch sử, các nhà cung cấp này được triển khai trên cây. Điều này có nghĩa là các nhà cung cấp dịch vụ lưu trữ cần triển khai logic của họ trong dự án Kubernetes cốt lõi.  Mã này sau đó sẽ được vận chuyển trong các thành phần mặt phẳng điều khiển Kubernetes có liên quan.

Có một số nhược điểm đối với mô hình này. Đầu tiên, nhà cung cấp dịch vụ lưu trữ không thể được quản lý ngoài băng tần. Tất cả các thay đổi đối với nhà cung cấp cần phải được gắn với bản phát hành Kubernetes. Ngoài ra, mọi hoạt động triển khai Kubernetes đều kèm theo mã không cần thiết. Ví dụ: các cụm chạy AWS vẫn có mã nhà cung cấp để tương tác với GCE PD. Rõ ràng là có giá trị cao trong việc đưa các tích hợp nhà cung cấp này ra bên ngoài và ngừng sử dụng chức năng trong cây. Trình điều khiển FlexVolume là một đặc tả triển khai ngoài cây ban đầu nhằm giải quyết vấn đề này. Tuy nhiên, FlexVolumes đã được đưa vào chế độ bảo trì để ủng hộ chủ đề tiếp theo của chúng tôi, Giao diện lưu trữ vùng chứa (CSI).

## Giao diện lưu trữ vùng chứa (CSI)

Giao diện lưu trữ vùng chứa là câu trả lời cho cách chúng tôi cung cấp bộ nhớ khối và tệp cho khối lượng công việc của mình. Việc triển khai CSI được coi là trình điều khiển, có kiến thức vận hành để trao đổi với các nhà cung cấp dịch vụ lưu trữ.  Các nhà cung cấp này trải rộng từ các hệ thống đám mây như Google Persistent Disks đến các hệ thống lưu trữ (chẳng hạn như Ceph) do bạn triển khai và quản lý. Trình điều khiển được triển khai bởi các nhà cung cấp lưu trữ trong các dự án nằm ngoài cây. Chúng có thể được quản lý hoàn toàn ngoài băng tần từ cụm mà chúng được triển khai bên trong. Ở mức cao, việc triển khai CSI có một trình cắm thêm bộ điều khiển và một trình cắm thêm nút. Các nhà phát triển trình điều khiển CSI có rất nhiều sự linh hoạt trong cách họ triển khai các thành phần này.  Thông thường, quá trình triển khai gói bộ điều khiển và trình cắm nút trong cùng một tệp nhị phân và bật một trong hai chế độ thông qua một biến môi trường, chẳng hạn như `X_CSI_MODE`. Kỳ vọng duy nhất là trình điều khiển đăng ký với kubelet và các điểm cuối trong đặc tả CSI được triển khai. Dịch vụ điều khiển chịu trách nhiệm quản lý việc tạo và xóa các ổ trong nhà cung cấp lưu trữ. Chức năng này mở rộng sang các tính năng (tùy chọn) như chụp ảnh nhanh khối lượng và mở rộng khối lượng. Dịch vụ nút có trách nhiệm

**The Container Storage Interface (CSI)** **|** **87** để chuẩn bị khối lượng để Pod sử dụng trên nút. Thông thường, điều này có nghĩa là thiết lập các giá treo và báo cáo thông tin về các ổ đĩa trên nút. Cả dịch vụ nút và bộ điều khiển cũng triển khai các dịch vụ nhận dạng để báo cáo thông tin, khả năng của trình cắm và liệu trình cắm có hoạt động tốt hay không. Với ý nghĩ này, Hình 4-1 thể hiện một kiến trúc cụm với các thành phần này được triển khai.

![Hình](/img/p110-24.jpg)

*Hình 4-1. Cụm chạy trình cắm CSI. Trình điều khiển chạy ở chế độ nút và bộ điều* *khiển. Bộ điều khiển thường được chạy dưới dạng Triển khai. Dịch vụ nút được* *triển khai dưới dạng DaemonSet, đặt Pod trên mỗi máy chủ.*

Chúng ta hãy xem xét sâu hơn về hai thành phần này, bộ điều khiển và nút.

### Bộ điều khiển CSI

Dịch vụ Bộ điều khiển CSI cung cấp các API để quản lý khối lượng trong hệ thống lưu trữ liên tục.  Mặt phẳng điều khiển Kubernetes  *không* tương tác trực tiếp với dịch vụ Bộ điều khiển CSI.  Thay vào đó, các bộ điều khiển được cộng đồng lưu trữ Kubernetes duy trì sẽ phản ứng với các sự kiện Kubernetes và chuyển chúng thành các hướng dẫn CSI, chẳng hạn như CreateVolumeRequest khi PersistentVolumeClaim mới được tạo.  Vì dịch vụ Bộ điều khiển CSI hiển thị các API của nó trên ổ cắm UNIX nên các bộ điều khiển thường được triển khai dưới dạng sidecar cùng với dịch vụ Bộ điều khiển CSI. Có nhiều bộ điều khiển bên ngoài, mỗi bộ điều khiển có hành vi khác nhau:

*nhà cung cấp bên ngoài* Khi PersistentVolumeClaims được tạo, điều này yêu cầu tạo một ổ đĩa từ trình điều khiển CSI. Sau khi ổ đĩa được tạo trong nhà cung cấp lưu trữ, nhà cung cấp này sẽ tạo một đối tượng PersistentVolume trong Kubernetes.

*trình đính kèm bên ngoài* Theo dõi các đối tượng VolumeAttachment, chúng khai báo rằng một ổ đĩa nên được gắn hoặc tách khỏi một nút. Gửi yêu cầu đính kèm hoặc tách ra tới trình điều khiển CSI.

*external-resizer* Phát hiện các thay đổi về kích thước bộ nhớ trong PersistentVolumeClaims.  Gửi yêu cầu mở rộng tới trình điều khiển CSI.

*trình chụp nhanh bên ngoài* Khi các đối tượng VolumeSnapshotContent được tạo, các yêu cầu chụp nhanh sẽ được gửi đến trình điều khiển.

Khi triển khai các trình cắm CSI, nhà phát triển không bắt buộc phải sử dụng các bộ điều khiển nói trên.  Tuy nhiên, việc sử dụng chúng được khuyến khích để ngăn chặn sự trùng lặp logic trong mọi plug-in CSI.

### Nút CSI

Trình cắm Node thường chạy cùng mã trình điều khiển với trình cắm bộ điều khiển. Tuy nhiên, chạy ở “chế độ nút” có nghĩa là nó tập trung vào các nhiệm vụ như gắn các ổ đĩa đính kèm, thiết lập hệ thống tệp của chúng và gắn các ổ đĩa vào Pod. Yêu cầu cho những hành vi này được thực hiện thông qua kubelet.  Cùng với người lái, các xe sidecar sau thường được đưa vào Pod:

*nút-trình điều khiển-đăng ký* Gửi yêu cầu đăng ký đến kubelet để thông báo về trình điều khiển CSI.

*thăm dò sự sống* Báo cáo tình trạng sức khỏe của trình điều khiển CSI.

## Triển khai lưu trữ dưới dạng dịch vụ

Hiện tại, chúng tôi đã đề cập đến những cân nhắc chính về lưu trữ ứng dụng, lưu trữ nguyên thủy có sẵn trong Kubernetes và tích hợp trình điều khiển bằng CSI. Bây giờ là lúc kết hợp những ý tưởng này lại với nhau và xem xét cách triển khai cung cấp dịch vụ lưu trữ cho nhà phát triển. Chúng tôi muốn cung cấp một cách khai báo để yêu cầu bộ nhớ và cung cấp bộ nhớ đó cho khối lượng công việc. Chúng tôi cũng muốn thực hiện việc này một cách linh hoạt, không yêu cầu quản trị viên cung cấp trước và đính kèm các tập. Đúng hơn, chúng tôi muốn đạt được điều này theo yêu cầu dựa trên nhu cầu của khối lượng công việc. Để bắt đầu triển khai việc này, chúng tôi sẽ sử dụng Amazon Web Services (AWS). Ví dụ này tích hợp với hệ thống lưu trữ khối đàn hồi của AWS.  Nếu bạn

**Implementing Storage as a Service** **|** **89** sự lựa chọn về nhà cung cấp khác nhau, phần lớn nội dung này sẽ vẫn có liên quan!  Chúng tôi chỉ đơn giản sử dụng nhà cung cấp này làm ví dụ cụ thể về cách tất cả các phần khớp với nhau.

Tiếp theo, chúng ta sẽ đi sâu vào cài đặt trình tích hợp/trình điều khiển, cung cấp các tùy chọn lưu trữ cho nhà phát triển, sử dụng bộ nhớ theo khối lượng công việc, thay đổi kích thước ổ đĩa và chụp ảnh nhanh ổ đĩa.

## Cài đặt

Cài đặt là một quá trình khá đơn giản bao gồm hai bước chính:

1. Định cấu hình quyền truy cập vào nhà cung cấp. 2.

Triển khai các thành phần trình điều khiển vào cụm.

Nhà cung cấp, trong trường hợp này là AWS, sẽ yêu cầu trình điều khiển tự nhận dạng, đảm bảo có quyền truy cập phù hợp. Trong trường hợp này, chúng tôi có ba tùy chọn có sẵn cho chúng tôi. Một là cập nhật hồ sơ cá thể của các nút Kubernetes. Điều này sẽ giúp chúng ta không phải lo lắng về thông tin xác thực ở cấp độ Kubernetes nhưng sẽ cung cấp các đặc quyền chung cho khối lượng công việc có thể tiếp cận API AWS. Tùy chọn thứ hai và có thể là an toàn nhất là giới thiệu dịch vụ nhận dạng có thể cung cấp quyền IAM cho khối lượng công việc cụ thể. Một dự án là một ví dụ về điều này là kiam. Cách tiếp cận này được đề cập trong Chương 10. Cuối cùng, bạn có thể thêm thông tin xác thực vào một bí mật được gắn vào trình điều khiển CSI. Trong mô hình này, bí mật sẽ trông như sau:

```
apiVersion: v1
kind: Secret
metadata:
  name: aws-secret
  namespace: kube-system
stringData:
  key_id: "AKIAWJQHICPELCJVKYNU"
  access_key: "jqWi1ut4KyrAHADIOrhH2Pd/vXpgqA9OZ3bCZ"
```

Tài khoản này sẽ có quyền truy cập để thao tác hệ thống lưu trữ cơ bản. Việc truy cập vào bí mật này phải được quản lý cẩn thận. Xem Chương 7 để biết thêm thông tin.

Với cấu hình này, các thành phần CSI có thể được cài đặt. Đầu tiên, bộ điều khiển được cài đặt dưới dạng Triển khai.  Khi chạy nhiều bản sao, nó sẽ sử dụng lựa chọn chỉ huy để xác định phiên bản nào sẽ được kích hoạt. Sau đó, plugin nút được cài đặt, có dạng DaemonSet chạy Pod trên mỗi nút. Sau khi được khởi tạo, các phiên bản của trình cắm thêm nút sẽ đăng ký với kubelets của chúng. Sau đó, kubelet sẽ báo cáo nút hỗ trợ CSI bằng cách tạo đối tượng CSINode cho mỗi nút Kubernetes. Đầu ra của cụm ba nút như sau:

```
$ kubectl get csinode
```

```
NAME                                       DRIVERS   AGE
ip-10-0-0-205.us-west-2.compute.internal   1         97m
ip-10-0-0-224.us-west-2.compute.internal   1         79m
ip-10-0-0-236.us-west-2.compute.internal   1         98m
```

Như chúng ta có thể thấy, có ba nút được liệt kê với một trình điều khiển được đăng ký trên mỗi nút. Kiểm tra YAML của một CSINode cho thấy những điều sau:

```
apiVersion: storage.k8s.io/v1
kind: CSINode
metadata:
  name: ip-10-0-0-205.us-west-2.compute.internal
spec:
  drivers:
    - allocatable:
        count: 25
      name: ebs.csi.aws.com
      nodeID: i-0284ac0df4da1d584
      topologyKeys:
        - topology.ebs.csi.aws.com/zone
```

Số lượng ổ đĩa tối đa được phép trên nút này.

Khi một nút được chọn cho một khối lượng công việc, giá trị này sẽ được chuyển vào CreateVolumeRequest để trình điều khiển biết *nơi* tạo ổ đĩa. Điều này rất quan trọng đối với các hệ thống lưu trữ nơi các nút trong cụm sẽ không có quyền truy cập vào cùng một bộ lưu trữ.  Ví dụ: trong AWS, khi một Pod được lên lịch trong vùng khả dụng thì Khối lượng phải được tạo trong cùng vùng đó.

Ngoài ra, trình điều khiển được đăng ký chính thức với cụm.  Các chi tiết có thể được tìm thấy trong đối tượng CSIDriver:

```
apiVersion: storage.k8s.io/v1
kind: CSIDriver
metadata:
  name: aws-ebs-csi-driver
  labels:
    app.kubernetes.io/name: aws-ebs-csi-driver
spec:
  attachRequired: true
  podInfoOnMount: false
  volumeLifecycleModes:
  - Persistent
```

Tên của nhà cung cấp đại diện cho trình điều khiển này.  Tên này sẽ được liên kết với (các) loại bộ nhớ mà chúng tôi cung cấp cho người dùng nền tảng.

**Implementing Storage as a Service** **|** **91**

Chỉ định rằng thao tác đính kèm phải được hoàn thành trước khi các tập đĩa được đính lên.

làmes không cần chuyển siêu dữ liệu Pod trong ngữ cảnh khi thiết lậpgắn kết.

Mô hình mặc định để cung cấp khối lượng liên tục.  Có thể bật hỗ trợ nội tuyến bằng cách đặt tùy chọn này thành `Ephemeral`. Ở chế độ tạm thời, dung lượng lưu trữ dự kiến sẽ chỉ tồn tại trong khoảng thời gian bằng Pod.

Các cài đặt và đối tượng mà chúng tôi đã khám phá cho đến nay là các tạo phẩm của quá trình khởi động của chúng tôi.  Đối tượng CSIDriver giúp khám phá chi tiết trình điều khiển dễ dàng hơn và được bao gồm trong gói triển khai trình điều khiển. Các đối tượng CSINode được quản lý bởi kubelet.  Một sidecar của công ty đăng ký chung được bao gồm trong Pod plug-in nút và nhận thông tin chi tiết từ trình điều khiển CSI rồi đăng ký trình điều khiển với kubelet. Sau đó, kubelet sẽ báo cáo số lượng trình điều khiển CSI có sẵn trên mỗi máy chủ. Hình 4-2 minh họa quá trình khởi động này.

![Hình](/img/p114-25.jpg)

*Hình 4-2. Đối tượng CSIDriver được triển khai và là một phần của gói trong khi* *trình cắm nút đăng ký với kubelet. Điều này lần lượt tạo/quản lý các đối tượng* *CSINode.*

### Hiển thị các tùy chọn lưu trữ

Để cung cấp tùy chọn lưu trữ cho nhà phát triển, chúng tôi cần tạo StorageClass. Đối với kịch bản này, chúng tôi giả định có hai loại bộ nhớ mà chúng tôi muốn hiển thị. Tùy chọn đầu tiên là hiển thị đĩa giá rẻ có thể được sử dụng cho nhu cầu duy trì khối lượng công việc. Nhiều khi, các ứng dụng không cần ổ SSD vì chúng chỉ lưu trữ một số tệp không yêu cầu đọc/ghi nhanh.  Như vậy, đĩa giá rẻ (HDD) sẽ là mặc định lựa chọn.  Sau đó, chúng tôi muốn cung cấp ổ SSD nhanh hơn với IOPS tùy chỉnh trên mỗi gigabyte được định cấu hình. Bảng 4-1 thể hiện các dịch vụ của chúng tôi; giá phản ánh chi phí AWS tại thời điểm viết bài này.

*Bảng 4-1. Dịch vụ lưu trữ* **Tên ưu đãi** **Loại lưu trữ** **Thông lượng tối đa trên mỗi tập Chi phí AWS** khối mặc định Ổ cứng (được tối ưu hóa) 40–90 MB/s 0,045 USD mỗi GB mỗi tháng khối hiệu suất SSD (io1) ~1000 MB/s 0,125 USD mỗi GB mỗi tháng + 0,065 USD mỗi IOPS được cung cấp mỗi tháng

Để tạo ra những sản phẩm này, chúng tôi sẽ tạo một lớp lưu trữ cho mỗi sản phẩm. Bên trong mỗi lớp lưu trữ có một trường `parameters`. Đây là nơi chúng ta có thể định cấu hình các cài đặt đáp ứng các tính năng trong Bảng 4-1.

```
kind: StorageClass
apiVersion: storage.k8s.io/v1
metadata:
  name: default-block
  annotations:
    storageclass.kubernetes.io/is-default-class: "true"
provisioner: ebs.csi.aws.com
allowVolumeExpansion: true
volumeBindingMode: WaitForFirstConsumer
parameters:
  type: st1
---
kind: StorageClass
apiVersion: storage.k8s.io/v1
metadata:
  name: performance-block
provisioner: ebs.csi.aws.com
parameters:
  type: io1
  iopsPerGB: "20"
```

Đây là tên của dịch vụ lưu trữ mà chúng tôi đang cung cấp cho người dùng nền tảng. Nó sẽ được tham chiếu từ PeristentVolumeClaims.

Điều này đặt ưu đãi làm mặc định.  Nếu PersistentVolumeClaim được tạo *mà* *không* chỉ định StorageClass thì `default-block` sẽ được sử dụng.

Ánh xạ tới trình điều khiển CSI nào sẽ được thực thi.

Cho phép mở rộng kích thước âm lượng thông qua các thay đổi đối với PersistentVolumeClaim.

Không cung cấp âm lượng cho đến khi Pod tiêu thụ PersistentVolumeClaim. Điều này sẽ đảm bảo âm lượng được tạo trong vùng khả dụng thích hợp của

**Implementing Storage as a Service** **|** **93**

Pod theo lịch trình. Nó cũng ngăn các PVC mồ côi tạo khối lượng trong AWS mà bạn sẽ phải trả phí.

Chỉ định loại bộ nhớ mà trình điều khiển cần có để đáp ứng các yêu cầu.

Loại thứ hai, được điều chỉnh sang SSD hiệu suất cao.

### Tiêu thụ dung lượng

Với các phần trước đó, giờ đây chúng tôi đã sẵn sàng để người dùng sử dụng các loại lưu trữ khác nhau này.  Chúng ta sẽ bắt đầu bằng cách xem xét trải nghiệm của nhà phát triển trong việc yêu cầu bộ nhớ.  Sau đó, chúng ta sẽ tìm hiểu nội bộ về mức độ hài lòng của nó.  Để bắt đầu, hãy xem nhà phát triển nhận được gì khi liệt kê các StorageClass có sẵn:

```
$ kubectl get storageclasses.storage.k8s.io
```

```
NAME                      PROVISIONER       RECLAIMPOLICY   VOLUMEBINDINGMODE
default-block (default)   ebs.csi.aws.com   Delete          Immediate
performance-block         ebs.csi.aws.com   Delete          WaitForFirstConsumer
```

```
ALLOWVOLUMEEXPANSION
true
true
```

Bằng cách cho phép các nhà phát triển tạo PVC, chúng tôi sẽ cho phép họ tham chiếu *bất kỳ* StorageClass nào. Nếu điều này có vấn đề, bạn có thể cân nhắc việc triển khai kiểm soát Xác thực nhập học để đánh giá xem các yêu cầu có phù hợp hay không.  Chủ đề này được đề cập trong Chương 8.

Giả sử nhà phát triển muốn cung cấp ổ cứng HDD rẻ hơn và ổ SSD hiệu suất cao hơn cho một ứng dụng.  Trong trường hợp này, hai PersistentVolumeClaims được tạo. Chúng ta sẽ gọi chúng lần lượt là `pvc0` và `pvc1`:

```
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: pvc0
spec:
  resources:
    requests:
      storage: 11Gi
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: pvc1
spec:
  resources:
```

```
    requests:
      storage: 14Gi
  storageClassName: performance-block
```

Điều này sẽ sử dụng lớp lưu trữ mặc định (`default-block`) và giả sử các giá trị mặc định khác như RWO và loại lưu trữ hệ thống tệp.

Đảm bảo `performance-block` được yêu cầu đối với trình điều khiển chứ không phải `default-` `block`.

Dựa trên cài đặt StorageClass, hai cài đặt này sẽ thể hiện các hành vi cung cấp khác nhau. Bộ lưu trữ hiệu suất (từ `pvc1`) được tạo dưới dạng ổ đĩa chưa được đính kèm trong AWS.  Tập đĩa này có thể được đính kèm nhanh chóng và sẵn sàng để sử dụng. Bộ nhớ mặc định (từ `pv0`) sẽ ở trạng thái `Pending` trong đó cụm đợi cho đến khi Pod tiêu thụ PVC để cung cấp bộ nhớ trong AWS.  Mặc dù việc này sẽ đòi hỏi nhiều công việc hơn để cung cấp khi Pod cuối cùng đã sử dụng xác nhận quyền sở hữu nhưng bạn sẽ không bị tính phí cho dung lượng lưu trữ chưa sử dụng! Có thể thấy mối quan hệ giữa xác nhận quyền sở hữu trong Kubernetes và khối lượng trong AWS trong Hình 4-3.

![Hình](/img/p117-26.jpg)

*Hình 4-3.* `pv1` *được cung cấp dưới dạng một khối trong AWS và CSIVolumeName* *được phổ biến để dễ dàng tương quan.* `pv0` *sẽ không có tập tương ứng được tạo cho* *đến khi Pod tham chiếu đến tập đó.*

Bây giờ hãy giả sử nhà phát triển tạo hai Pod. Một Pod tham chiếu `pv0` trong khi các Pod còn lại tham chiếu `pv1`.  Sau khi mỗi Pod được lên lịch trên một Nút, âm lượng sẽ được gắn vào nút đó để tiêu thụ. Đối với `pv0`, trước khi điều này xảy ra, ổ đĩa cũng sẽ được tạo trong AWS. Với các Pod được lên lịch và các khối được đính kèm, một hệ thống tệp được thiết lập và bộ lưu trữ được gắn vào vùng chứa. Vì đây là các khối lượng cố định nên hiện tại chúng tôi đã giới thiệu một mô hình mà ngay cả khi Pod được lên lịch lại sang một nút khác thì khối lượng vẫn có thể đi kèm với nó.  Quy trình từ đầu đến cuối về cách chúng tôi đáp ứng yêu cầu lưu trữ tự phục vụ được hiển thị trong Hình 4-4.

**Implementing Storage as a Service** **|** **95**

![Hình](/img/p118-27.jpg)

*Hình 4-4. Luồng từ đầu đến cuối của trình điều khiển và Kubernetes làm việc cùng* *nhau để đáp ứng yêu cầu lưu trữ.*

Sự kiện đặc biệt hữu ích trong việc gỡ lỗi tương tác lưu trữ với CSI.  Bởi vì việc cung cấp, gắn và lắp đều diễn ra để đáp ứng PVC, bạn nên xem các sự kiện trên các đối tượng này khi các thành phần khác nhau báo cáo những gì chúng đã thực hiện. `kubectl describe -n $NAMESPACE pvc $PVC_NAME` là một cách dễ dàng để xem những sự kiện này.

## Resizing

Thay đổi kích thước là một tính năng được hỗ trợ trong `aws-ebs-csi-driver`. Trong hầu hết các triển khai CSI, bộ điều khiển `external-resizer` được sử dụng để phát hiện các thay đổi trong các đối tượng PersistentVolu‐meClaim. Khi phát hiện thay đổi kích thước, nó sẽ được chuyển tiếp đến trình điều khiển, trình điều khiển này sẽ mở rộng âm lượng. Trong trường hợp này, trình điều khiển chạy trong plug-in bộ điều khiển sẽ tạo điều kiện mở rộng bằng API AWS EBS. Sau khi ổ đĩa được mở rộng trong EBS, không gian mới *không* có thể sử dụng ngay được cho vùng chứa. Điều này là do hệ thống tập tin vẫn chỉ chiếm không gian ban đầu. Để hệ thống tệp mở rộng, chúng tôi cần đợi phiên bản trình điều khiển của trình cắm nút mở rộng hệ thống tệp. Tất cả điều này có thể được thực hiện *mà không* chấm dứt Pod. Việc mở rộng hệ thống tệp có thể được nhìn thấy trong các nhật ký sau từ trình điều khiển CSI của trình cắm thêm nút:

```
mount_linux.go: Attempting to determine if disk "/dev/nvme1n1" is formatted
using blkid with args: ([-p -s TYPE -s PTTYPE -o export /dev/nvme1n1])
```

```
mount_linux.go: Output: "DEVNAME=/dev/nvme1n1\nTYPE=ext4\n", err: <nil>
```

```
resizefs_linux.go: ResizeFS.Resize - Expanding mounted volume /dev/nvme1n1
```

```
resizefs_linux.go: Device /dev/nvme1n1 resized successfully
```

Kubernetes không hỗ trợ thu nhỏ trường kích thước của PVC. Trừ khi trình điều khiển CSI cung cấp giải pháp thay thế cho vấn đề này, bạn không thể giảm kích thước mà không tạo lại ổ đĩa. Hãy ghi nhớ điều này khi tăng khối lượng.

## Snapshots

Để tạo điều kiện thuận lợi cho việc sao lưu định kỳ dữ liệu ổ đĩa được sử dụng bởi các bộ chứa, chức năng chụp nhanh có sẵn.  Chức năng này thường được chia thành hai bộ điều khiển, chịu trách nhiệm cho hai CRD khác nhau.  CRD bao gồm VolumeSnapshot và VolumeContentSnapshot.  Ở cấp độ cao, VolumeSnapshot chịu trách nhiệm về vòng đời của các tập. Dựa trên các đối tượng này, VolumeContentSnapshots được quản lý bởi bộ điều khiển trình chụp nhanh bên ngoài. Bộ điều khiển này thường được chạy như một sidecar trong plug-in bộ điều khiển của CSI và chuyển tiếp các yêu cầu tới người lái xe.

Tại thời điểm viết bài này, các đối tượng này được triển khai dưới dạng CRD chứ không phải đối tượng API Kubernetes cốt lõi. Điều này yêu cầu trình điều khiển CSI hoặc bản phân phối Kubernetes phải triển khai các định nghĩa CRD trước thời hạn.

Tương tự như việc cung cấp dung lượng lưu trữ thông qua StorageClasses, tính năng chụp nhanh được cung cấp bằng cách giới thiệu lớp Snapshot. YAML sau đây đại diện cho lớp này:

```
apiVersion: snapshot.storage.k8s.io/v1beta1
kind: VolumeSnapshotClass
metadata:
  name: default-snapshots
driver: ebs.csi.aws.com
deletionPolicy: Delete
```

Trình điều khiển nào sẽ ủy quyền yêu cầu chụp nhanh.

Liệu có nên xóa VolumeSnapshotContent khi xóa VolumeSnap-shot hay không. Trên thực tế, khối lượng thực tế có thể bị xóa (tùy thuộc vào sự hỗ trợ từ nhà cung cấp).

Trong Không gian tên của ứng dụng và PersistentVolumeClaim, VolumeSnapshot có thể được tạo. Một ví dụ như sau:

**Implementing Storage as a Service** **|** **97**

```
apiVersion: snapshot.storage.k8s.io/v1beta1
kind: VolumeSnapshot
metadata:
  name: snap1
spec:
  volumeSnapshotClassName: default-snapshots
  source:
    persistentVolumeClaimName: pvc0
```

Chỉ định lớp, thông báo cho trình điều khiển sử dụng.

Chỉ định xác nhận quyền sở hữu khối lượng để thông báo khối lượng cần chụp nhanh.

Sự tồn tại của đối tượng này sẽ cho biết nhu cầu tạo đối tượng VolumeSnapshotContent. Đối tượng này có phạm vi toàn cụm. Việc phát hiện đối tượng VolumeSnapshot- Nội dung sẽ đưa ra yêu cầu tạo ảnh chụp nhanh và trình điều khiển sẽ đáp ứng điều này bằng cách liên lạc với AWS EBS.  Sau khi hài lòng, VolumeSnapshot sẽ báo cáo ReadyToUse. Hình 4-5 thể hiện mối quan hệ giữa các đối tượng khác nhau.

![Hình](/img/p120-28.jpg)

*Hình 4-5. Các đối tượng khác nhau và mối quan hệ của chúng tạo nên luồng ảnh chụp nhanh.*

Với ảnh chụp nhanh tại chỗ, chúng ta có thể khám phá kịch bản mất dữ liệu. Cho dù tập ban đầu vô tình bị xóa, bị lỗi hay bị xóa do PersistentVolumeClaim vô tình xóa, chúng tôi đều có thể thiết lập lại dữ liệu.  Để thực hiện việc này, một PersistentVolumeClaim mới được tạo với `spec.dataSource` được chỉ định. `dataSource` hỗ trợ tham chiếu VolumeSnapshot có thể đưa dữ liệu vào xác nhận quyền sở hữu mới. Tệp kê khai sau đây sẽ khôi phục từ ảnh chụp nhanh được tạo trước đó:

```
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: pvc-reclaim
spec:
  accessModes:
    - ReadWriteOnce
  storageClassName: default-block
  resources:
    requests:
      storage: 600Gi
  dataSource:
    name: snap1
    kind: VolumeSnapshot
    apiGroup: snapshot.storage.k8s.io
```

Phiên bản VolumeSnapshot tham chiếu ảnh chụp nhanh EBS để bổ sung PVC mới.

Sau khi Pod được tạo lại để tham chiếu xác nhận quyền sở hữu mới này, trạng thái được chụp nhanh cuối cùng sẽ quay trở lại vùng chứa! Bây giờ chúng tôi có quyền truy cập vào tất cả các tính năng cơ bản để tạo giải pháp sao lưu và phục hồi mạnh mẽ. Các giải pháp có thể bao gồm từ việc lập lịch chụp ảnh nhanh thông qua CronJob, viết bộ điều khiển tùy chỉnh hoặc sử dụng các công cụ như Velero để sao lưu các đối tượng Kubernetes cùng với khối lượng dữ liệu theo lịch trình. **Tóm tắt** Trong chương này, chúng ta đã khám phá nhiều chủ đề về lưu trữ container. Đầu tiên, chúng tôi muốn hiểu sâu sắc về các yêu cầu ứng dụng để đưa ra quyết định kỹ thuật tốt nhất.  Sau đó, chúng tôi muốn đảm bảo rằng nhà cung cấp dịch vụ lưu trữ cơ bản của chúng tôi có thể đáp ứng những nhu cầu này và chúng tôi có chuyên môn vận hành (khi được yêu cầu) để vận hành chúng.  Cuối cùng, chúng ta nên thiết lập sự tích hợp giữa bộ điều phối và hệ thống lưu trữ, đảm bảo các nhà phát triển có thể nhận được bộ lưu trữ họ cần mà không cần thành thạo hệ thống lưu trữ cơ bản.

