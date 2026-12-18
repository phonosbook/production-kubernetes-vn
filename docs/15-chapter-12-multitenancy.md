---
title: "CHAPTER 12 Multitenancy"
---

# CHAPTER 12 Multitenancy

Khi xây dựng nền tảng ứng dụng sản xuất trên Kubernetes, bạn phải xem xét cách xử lý các đối tượng thuê sẽ chạy trên nền tảng.  Như chúng ta đã thảo luận trong suốt cuốn sách này, Kubernetes cung cấp một tập hợp các tính năng nền tảng mà bạn có thể sử dụng để triển khai nhiều yêu cầu.  Việc thuê khối lượng công việc cũng không khác.  Kubernetes cung cấp nhiều nút bấm khác nhau mà bạn có thể sử dụng để đảm bảo người thuê có thể cùng tồn tại một cách an toàn trên cùng một nền tảng.  Như đã nói, Kubernetes không xác định đối tượng thuê.  Đối tượng thuê có thể là một ứng dụng, nhóm phát triển, đơn vị kinh doanh hoặc thứ gì khác. Việc xác định đối tượng thuê tùy thuộc vào bạn và tổ chức của bạn và chúng tôi hy vọng chương này sẽ giúp bạn thực hiện nhiệm vụ đó. Sau khi xác định đối tượng thuê của mình là ai, bạn phải xác định xem có nên sử dụng nhiều đối tượng thuê chạy trên cùng một nền tảng hay không. Theo kinh nghiệm giúp các tổ chức lớn xây dựng nền tảng ứng dụng, chúng tôi nhận thấy rằng các nhóm nền tảng thường quan tâm đến việc vận hành một nền tảng nhiều đối tượng thuê. Như đã nói, quyết định này bắt nguồn chắc chắn từ bản chất của những người thuê nhà khác nhau và sự tin tưởng tồn tại giữa họ. Ví dụ: một doanh nghiệp cung cấp nền tảng ứng dụng dùng chung là một câu chuyện khác với một công ty cung cấp dịch vụ container cho khách hàng bên ngoài. Trong chương này, trước tiên chúng ta sẽ khám phá mức độ cô lập của đối tượng thuê mà bạn có thể đạt được với Kubernetes. Tính chất khối lượng công việc và các yêu cầu cụ thể của bạn sẽ quyết định mức độ cô lập mà bạn cần cung cấp.  Sự cô lập càng mạnh thì mức đầu tư bạn cần thực hiện vào lĩnh vực này càng cao. Sau đó, chúng ta sẽ thảo luận về Không gian tên Kubernetes, một khối xây dựng thiết yếu cho phép phần lớn khả năng đa nhiệm trong Kubernetes. Cuối cùng, chúng ta sẽ tìm hiểu các tính năng Kubernetes khác nhau mà bạn có thể tận dụng để cách ly các đối tượng thuê trên cụm nhiều đối tượng thuê, bao gồm Kiểm soát quyền truy cập dựa trên vai trò (RBAC), Yêu cầu và giới hạn tài nguyên, Chính sách bảo mật nhóm và các tính năng khác.

## Mức độ cô lập

Kubernetes phù hợp với nhiều mô hình thuê khác nhau, mỗi mô hình đều có ưu và nhược điểm. Yếu tố quan trọng nhất quyết định nên triển khai mô hình nào là mức độ cô lập mà khối lượng công việc của bạn yêu cầu.  Ví dụ: việc chạy mã không đáng tin cậy do các bên thứ ba khác nhau phát triển thường yêu cầu sự cách ly mạnh mẽ hơn so với việc lưu trữ các ứng dụng nội bộ của tổ chức bạn. Nói rộng hơn, có hai mô hình thuê mà bạn có thể làm theo: cụm một bên thuê và cụm nhiều bên thuê.  Hãy thảo luận về điểm mạnh và điểm yếu của từng mô hình.

## Cụm một bên thuê

Mô hình cụm một đối tượng thuê (được mô tả trong Hình 12-1) cung cấp sự tách biệt mạnh mẽ nhất giữa các đối tượng thuê, vì không có sự chia sẻ tài nguyên cụm.  Mô hình này khá hấp dẫn vì bạn không phải giải quyết các vấn đề phức tạp về nhiều bên thuê có thể phát sinh. Nói cách khác, không có vấn đề cô lập người thuê nhà nào cần giải quyết.

![Hình](/img/p376-95.jpg)

*Hình 12-1. Mỗi đối tượng thuê chạy trong một cụm riêng biệt (CP đại diện cho một nút mặt phẳng điều khiển).*

Cụm một người thuê có thể khả thi nếu bạn có một số lượng nhỏ người thuê. Tuy nhiên, mô hình này có thể gặp phải những nhược điểm sau:

*Chi phí tài nguyên* Mỗi cụm đối tượng thuê đơn phải chạy mặt phẳng điều khiển riêng, trong hầu hết các trường hợp, yêu cầu ít nhất ba nút chuyên dụng.  Bạn càng có nhiều đối tượng thuê thì càng có nhiều tài nguyên dành riêng cho mặt phẳng điều khiển cụm—tài nguyên mà bạn có thể sử dụng để chạy khối lượng công việc. Ngoài mặt phẳng điều khiển, mỗi cụm còn lưu trữ một tập hợp khối lượng công việc để cung cấp các dịch vụ nền tảng. Các dịch vụ nền tảng này cũng phát sinh chi phí chung vì chúng có thể được chia sẻ giữa những người thuê khác nhau trong một cụm nhiều người thuê.  Các công cụ giám sát, bộ điều khiển chính sách (ví dụ: Tác nhân chính sách mở) và bộ điều khiển Ingress là những ví dụ điển hình. *Sự phức tạp trong quản lý tăng lên* Quản lý một số lượng lớn các cụm có thể trở thành một thách thức đối với các nhóm nền tảng. Mỗi cụm cần được triển khai, theo dõi, nâng cấp, v.v. Hãy tưởng tượng bạn phải khắc phục lỗ hổng bảo mật trên hàng trăm cụm.  Đầu tư vào công cụ tiên tiến là cần thiết để các nhóm nền tảng thực hiện việc này một cách hiệu quả.

Ngay cả với những hạn chế vừa đề cập, chúng tôi đã thấy nhiều triển khai thành công cụm một bên thuê trong lĩnh vực này. Và với công cụ vòng đời cụm như API cụm đã đạt đến độ hoàn thiện, mô hình một đối tượng thuê đã trở nên dễ dàng áp dụng hơn. Như đã nói, phần lớn trọng tâm của chúng tôi trong lĩnh vực này là trợ giúp các tổ chức có cụm nhiều đối tượng thuê, điều mà chúng tôi sẽ thảo luận tiếp theo.

### Cụm nhiều bên thuê

Các cụm lưu trữ nhiều đối tượng thuê có thể giải quyết các nhược điểm của cụm một đối tượng thuê mà chúng ta đã thảo luận trước đây. Thay vì triển khai và quản lý một cụm cho mỗi người thuê, nhóm nền tảng có thể tập trung vào số lượng cụm nhỏ hơn, giúp giảm chi phí tài nguyên và độ phức tạp trong quản lý (như trong Hình 12-2). Như đã nói, có một sự đánh đổi đang được thực hiện.  Việc triển khai các cụm nhiều đối tượng thuê phức tạp và nhiều sắc thái hơn vì bạn phải đảm bảo rằng các đối tượng thuê có thể cùng tồn tại mà không ảnh hưởng lẫn nhau.

![Hình](/img/p377-96.jpg)

*Hình 12-2. Một cụm duy nhất được chia sẻ bởi nhiều đối tượng thuê (CP đại diện* *cho nút mặt phẳng điều khiển).*

Đa thuê nhà có hai loại, thuê nhiều nhóm mềm và thuê nhiều nhóm cứng. *Đa thuê* *mềm*, đôi khi được gọi là "nhiều nhóm", giả định rằng tồn tại một số mức độ tin cậy giữa những người thuê trên nền tảng.  Mô hình này thường khả thi khi người thuê thuộc cùng một tổ chức. Ví dụ: một nền tảng ứng dụng doanh nghiệp lưu trữ các đối tượng thuê khác nhau thường có thể đảm nhận trạng thái đa đối tượng thuê mềm. Điều này là do những người thuê nhà được khuyến khích trở thành những người hàng xóm tốt khi họ đưa tổ chức của mình tới thành công. Tuy nhiên, mặc dù mục đích là tích cực nhưng việc cách ly người thuê vẫn cần thiết vì các vấn đề không chủ ý có thể phát sinh (ví dụ: lỗ hổng bảo mật, lỗi, v.v.).

Mặt khác, mô hình *mạng đa thuê cứng* cho thấy không có sự tin tưởng giữa những người thuê nhà.  Từ quan điểm bảo mật, người thuê thậm chí còn được coi là đối thủ để đảm bảo áp dụng các cơ chế cách ly thích hợp.  Một nền tảng chạy mã không đáng tin cậy thuộc về các tổ chức khác nhau là một ví dụ điển hình. TRONG

**Degrees of Isolation** **|** **355**

Trong trường hợp này, sự cách ly mạnh mẽ giữa những người thuê nhà là rất quan trọng để đảm bảo họ có thể chia sẻ cụm một cách an toàn.

Dựa trên chủ đề tương tự về nhà ở ở Chương 1, chúng ta có thể nói rằng mô hình đa sở hữu mềm tương đương với một gia đình cùng chung sống. Họ dùng chung nhà bếp, phòng khách và các tiện ích nhưng mỗi thành viên trong gia đình đều có phòng ngủ riêng. Ngược lại, mô hình đa sở hữu cứng được thể hiện tốt hơn bằng một tòa nhà chung cư. Nhiều gia đình ở chung tòa nhà, nhưng mỗi gia đình sống sau cánh cửa trước bị khóa. Mặc dù các mô hình đa đối tượng thuê mềm và cứng có thể giúp hướng dẫn các cuộc trò chuyện về nền tảng đa đối tượng thuê, nhưng việc triển khai vẫn chưa rõ ràng. Thực tế là tính đa bội được mô tả tốt nhất dưới dạng một quang phổ. Một mặt, chúng ta không có sự cô lập nào cả. Người thuê có thể tự do làm bất cứ điều gì trên nền tảng và sử dụng tất cả tài nguyên của nó. Mặt khác, chúng tôi có sự cách ly hoàn toàn đối tượng thuê, trong đó đối tượng thuê được kiểm soát và cách ly chặt chẽ trên tất cả các lớp của nền tảng. Như bạn có thể tưởng tượng, việc thiết lập một nền tảng nhiều đối tượng thuê sản xuất mà không có sự cô lập đối với đối tượng thuê là không khả thi. Đồng thời, việc xây dựng một nền tảng nhiều người thuê với sự cách ly hoàn toàn với người thuê có thể là một nỗ lực tốn kém (hoặc thậm chí vô ích). Vì vậy, điều quan trọng là tìm ra điểm phù hợp trong phạm vi đa thuê bao sẽ phù hợp với khối lượng công việc và tổ chức của bạn nói chung. Để xác định mức cách ly cần thiết cho khối lượng công việc của bạn, bạn phải xem xét các lớp khác nhau mà bạn *có thể* áp dụng mức cách ly trong nền tảng dựa trên Kubernetes: *Workload plane* Mặt phẳng khối lượng công việc bao gồm các nút nơi khối lượng công việc sẽ chạy.  Trong kịch bản nhiều bên thuê, khối lượng công việc thường được lên lịch trên nhóm nút dùng chung. Sự cô lập ở cấp độ này liên quan đến việc chia sẻ công bằng các tài nguyên nút, ranh giới bảo mật và mạng, v.v.

*Mặt phẳng điều khiển* Mặt phẳng điều khiển bao gồm các thành phần tạo nên cụm Kubernetes, chẳng hạn như máy chủ API, trình quản lý bộ điều khiển và bộ lập lịch. Có nhiều cơ chế khác nhau có sẵn trong Kubernetes để phân tách đối tượng thuê ở cấp độ này, bao gồm ủy quyền (tức là RBAC), kiểm soát nhập học cũng như mức độ ưu tiên và công bằng của API.

*Dịch vụ nền tảng* Các dịch vụ nền tảng bao gồm ghi nhật ký tập trung, giám sát, xâm nhập, DNS trong cụm và các dịch vụ khác.  Tùy thuộc vào khối lượng công việc, các dịch vụ hoặc khả năng này cũng có thể yêu cầu một số mức độ cách ly. Ví dụ: bạn có thể muốn ngăn người thuê kiểm tra nhật ký của nhau hoặc khám phá các dịch vụ của nhau thông qua máy chủ DNS của cụm.

Kubernetes cung cấp các nguyên hàm khác nhau mà bạn có thể sử dụng để triển khai cách ly ở mỗi lớp này. Trước khi tìm hiểu sâu hơn, chúng ta sẽ thảo luận về Kubernetes Namespace, ranh giới nền tảng cho phép bạn tách biệt các đối tượng thuê trên một cụm. **Ranh giới không gian tên** Không gian tên cho phép một số khả năng khác nhau trong API Kubernetes.  Chúng cho phép bạn tổ chức cụm của mình, thực thi chính sách, kiểm soát quyền truy cập, v.v. Quan trọng hơn, chúng là một khối xây dựng quan trọng khi triển khai nền tảng Kubernetes nhiều đối tượng thuê, vì chúng cung cấp nền tảng để tích hợp và cách ly đối tượng thuê. Tuy nhiên, khi nói đến việc cách ly đối tượng thuê, điều quan trọng cần lưu ý là Namespace là một cấu trúc logic trong mặt phẳng điều khiển Kubernetes. Nếu không có chính sách hoặc cấu hình bổ sung, Không gian tên sẽ không có tác động gì đến mặt phẳng khối lượng công việc. Ví dụ: khối lượng công việc thuộc các Không gian tên khác nhau có khả năng chạy trên cùng một nút trừ khi áp dụng các ràng buộc lập lịch nâng cao.  Cuối cùng, Không gian tên chỉ là một phần siêu dữ liệu được gắn vào tài nguyên trong API Kubernetes.

Như đã nói, nhiều cơ chế cách ly mà chúng ta sẽ khám phá trong chương này xoay quanh cấu trúc Không gian tên. RBAC, hạn ngạch tài nguyên và chính sách mạng là những ví dụ về các cơ chế như vậy.  Do đó, một trong những quyết định đầu tiên cần đưa ra khi thiết kế chiến lược thuê của bạn là thiết lập cách tận dụng Không gian tên. Khi giúp đỡ các tổ chức trong lĩnh vực này, chúng tôi đã thấy các cách tiếp cận sau:

*Không gian tên cho mỗi đội* Trong mô hình này, mỗi nhóm có quyền truy cập vào một Không gian tên duy nhất trong cụm.  Cách tiếp cận này giúp việc áp dụng chính sách và hạn ngạch cho các nhóm cụ thể trở nên đơn giản. Tuy nhiên, việc tồn tại của các nhóm trong một Không gian tên duy nhất có thể là một thách thức nếu họ sở hữu nhiều dịch vụ.  Nhìn chung, chúng tôi thấy rằng mô hình này có thể khả thi đối với các tổ chức nhỏ mới bắt đầu sử dụng Kubernetes.

*Không gian tên cho mỗi ứng dụng* Cách tiếp cận này cung cấp Không gian tên cho mỗi ứng dụng trong cụm, giúp việc áp dụng chính sách và hạn ngạch dành riêng cho ứng dụng trở nên dễ dàng hơn. Nhược điểm là mô hình này thường dẫn đến việc đối tượng thuê có quyền truy cập vào nhiều Không gian tên, điều này có thể làm phức tạp quá trình giới thiệu đối tượng thuê cũng như khả năng áp dụng chính sách và hạn mức ở cấp độ đối tượng thuê.  Như đã nói, cách tiếp cận này có lẽ là khả thi nhất đối với các tổ chức và doanh nghiệp lớn đang xây dựng nền tảng nhiều đối tượng thuê.

*Không gian tên cho mỗi tầng* Mẫu này thiết lập các tầng thời gian chạy (hoặc môi trường) khác nhau bằng cách sử dụng Không gian tên. Chúng tôi thường tránh cách tiếp cận này vì chúng tôi thích sử dụng các cụm riêng biệt cho các tầng phát triển, dàn dựng và sản xuất.

**The Namespace Boundary** **|** **357**

Cách tiếp cận được sử dụng phần lớn phụ thuộc vào yêu cầu cách ly và cơ cấu tổ chức của bạn. Nếu bạn đang thiên về mô hình Không gian tên cho mỗi nhóm, hãy nhớ rằng tất cả tài nguyên trong Không gian tên đều có thể truy cập được bởi tất cả các thành viên trong nhóm hoặc khối lượng công việc trong Không gian tên. Ví dụ: giả sử Alice và Bob ở cùng một đội, không có cách nào ngăn Alice xem Bí mật của Bob nếu cả hai đều được ủy quyền lấy Bí mật trong Không gian tên của nhóm.

## Đa nhiệm trong Kubernetes

Tính đến thời điểm này, chúng ta đã thảo luận về các mô hình thuê khác nhau mà bạn có thể triển khai khi xây dựng nền tảng dựa trên Kubernetes. Trong phần còn lại của chương này, chúng ta sẽ tập trung vào các cụm nhiều đối tượng thuê và các khả năng Kubernetes khác nhau mà bạn có thể tận dụng để lưu trữ đối tượng thuê của mình một cách an toàn và hiệu quả. Khi đọc qua các phần này, bạn sẽ thấy rằng chúng tôi đã đề cập đến một số khả năng này trong các chương khác. Trong những trường hợp đó, chúng tôi sẽ đề cập đến chúng một lần nữa, nhưng chúng tôi sẽ tập trung vào khía cạnh đa dạng của chúng. Đầu tiên, chúng ta sẽ tập trung vào các cơ chế cách ly có sẵn trong lớp mặt phẳng điều khiển. Chủ yếu là RBAC, hạn ngạch tài nguyên và xác thực webhook tuyển sinh.  Sau đó, chúng ta sẽ chuyển sang mặt phẳng khối lượng công việc, nơi chúng ta sẽ thảo luận về các yêu cầu và giới hạn tài nguyên, Chính sách mạng và Chính sách bảo mật nhóm. Cuối cùng, chúng ta sẽ đề cập đến việc giám sát và ghi nhật ký tập trung dưới dạng các dịch vụ nền tảng mẫu mà bạn có thể thiết kế cho nhiều đối tượng thuê.

### Kiểm soát truy cập dựa trên vai trò (RBAC)

Khi lưu trữ nhiều đối tượng thuê trong cùng một cụm, bạn phải thực thi cách ly ở lớp máy chủ API để ngăn đối tượng thuê sửa đổi các tài nguyên không thuộc về họ.  Cơ chế ủy quyền RBAC cho phép bạn định cấu hình chính sách này.  Như chúng ta đã thảo luận trong Chương 10, máy chủ API hỗ trợ các cơ chế khác nhau để thiết lập danh tính của người dùng hoặc người thuê. Sau khi được thiết lập, danh tính của đối tượng thuê sẽ được chuyển tới hệ thống RBAC để xác định xem đối tượng thuê có được phép thực hiện hành động được yêu cầu hay không.

Khi đưa người thuê vào cụm, bạn có thể cấp cho họ quyền truy cập vào một hoặc nhiều Không gian tên mà họ có thể tạo và quản lý tài nguyên API. Để ủy quyền cho từng đối tượng thuê, bạn phải liên kết Vai trò hoặc ClusterRoles với danh tính của họ.  Sự ràng buộc đạt được bằng tài nguyên RoleBinding.  Đoạn mã sau đây hiển thị một ví dụ về RoleBinding cấp quyền truy cập chế độ xem Nhóm `app1-viewer` vào Không gian tên `app1`. Trừ khi bạn có trường hợp sử dụng phù hợp, hãy tránh sử dụng ClusterRoleBindings cho đối tượng thuê vì nó cho phép đối tượng thuê tận dụng vai trò bị ràng buộc trên tất cả các Không gian tên.

```
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: viewers
  namespace: app1
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: view
subjects:
- apiGroup: rbac.authorization.k8s.io
  kind: Group
  name: app1-viewer
```

Bạn sẽ nhận thấy trong ví dụ này rằng RoleBinding tham chiếu đến ClusterRole có tên `view`. Đây là một vai trò tích hợp có sẵn trong Kubernetes. Kubernetes cung cấp một tập hợp các vai trò tích hợp bao gồm các trường hợp sử dụng phổ biến:

*xem* Vai trò xem cấp cho người thuê quyền truy cập chỉ đọc vào các tài nguyên trong phạm vi Không gian tên. Ví dụ: vai trò này có thể được ràng buộc với tất cả các nhà phát triển trong một nhóm, vì nó cho phép họ kiểm tra và khắc phục sự cố tài nguyên của họ trong các cụm sản xuất. *edit* Vai trò chỉnh sửa cho phép đối tượng thuê tạo, sửa đổi và xóa các tài nguyên trong phạm vi Không gian tên, ngoài việc xem chúng. Với khả năng của vai trò này, sự ràng buộc của vai trò này phụ thuộc rất nhiều vào cách tiếp cận triển khai ứng dụng của bạn. *admin* Ngoài việc xem và chỉnh sửa tài nguyên, vai trò quản trị viên có thể tạo Vai trò và Ràng buộc vai trò. Vai trò này thường được ràng buộc với quản trị viên đối tượng thuê để ủy quyền các mối quan tâm về quản lý Không gian tên.

Những vai trò tích hợp này là điểm khởi đầu tốt. Như đã nói, chúng có thể được coi là quá rộng vì chúng cấp quyền truy cập vào một số lượng lớn tài nguyên trong API Kubernetes. Để tuân theo nguyên tắc đặc quyền tối thiểu, bạn có thể tạo các vai trò có phạm vi chặt chẽ cho phép tập hợp các tài nguyên và hành động tối thiểu cần thiết để hoàn thành công việc.  Tuy nhiên, hãy nhớ rằng điều này có thể dẫn đến chi phí quản lý vì bạn có thể cần quản lý nhiều vai trò riêng biệt.

Trong hầu hết các triển khai Kubernetes, đối tượng thuê thường được ủy quyền liệt kê tất cả các Không gian tên trên cụm.  Đây là vấn đề nếu bạn cần ngăn người thuê biết những Không gian tên khác tồn tại, vì hiện tại không có cách nào đạt được điều này bằng hệ thống Kubernetes RBAC.  Nếu bạn có yêu cầu này, bạn phải xây dựng một bản tóm tắt ở cấp độ cao hơn để xử lý nó (Tài nguyên Dự án của OpenShift là một ví dụ về bản tóm tắt giải quyết vấn đề này).

RBAC là điều bắt buộc khi chạy nhiều đối tượng thuê trong cùng một cụm. Nó cung cấp sự cách ly ở lớp mặt phẳng điều khiển, điều này cần thiết để ngăn người thuê xem và sửa đổi tài nguyên của nhau. Đảm bảo tận dụng RBAC khi xây dựng nền tảng dựa trên Kubernetes nhiều bên thuê.

### Hạn ngạch tài nguyên

Với tư cách là nhà điều hành nền tảng cung cấp nền tảng nhiều đối tượng thuê, bạn cần đảm bảo rằng mỗi đối tượng thuê nhận được một phần thích hợp các tài nguyên cụm hạn chế. Mặt khác, không có gì ngăn cản một người thuê đầy tham vọng (hoặc có thể có ác ý) tiêu thụ toàn bộ cụm và bỏ đói những người thuê khác một cách hiệu quả. Để đặt giới hạn tiêu thụ tài nguyên, bạn có thể sử dụng tính năng hạn ngạch tài nguyên của Kubernetes.  Hạn ngạch tài nguyên áp dụng ở cấp Không gian tên và chúng có thể giới hạn hai loại tài nguyên. Một mặt, bạn có thể kiểm soát lượng tài nguyên điện toán có sẵn cho Không gian tên, chẳng hạn như CPU, bộ nhớ và bộ lưu trữ. Mặt khác, bạn có thể giới hạn số lượng đối tượng API có thể được tạo trong Không gian tên, chẳng hạn như số lượng Pod, Dịch vụ, v.v. Một tình huống phổ biến yêu cầu giới hạn đối tượng API là kiểm soát số lượng Dịch vụ LoadBalancer trong môi trường đám mây, điều này có thể tốn kém.

Vì hạn ngạch áp dụng ở cấp Không gian tên nên chiến lược Không gian tên của bạn sẽ tác động đến cách bạn đặt cấu hình hạn ngạch. Nếu đối tượng thuê có quyền truy cập vào một Không gian tên duy nhất thì việc áp dụng hạn ngạch cho từng đối tượng thuê rất đơn giản vì bạn có thể tạo ResourceQuota cho từng đối tượng thuê trong Không gian tên của họ. Câu chuyện càng phức tạp hơn khi người thuê có quyền truy cập vào nhiều Không gian tên.  Trong trường hợp này, bạn cần tự động hóa thêm hoặc bộ điều khiển bổ sung để thực thi hạn ngạch trên các Không gian tên khác nhau. (Bộ điều khiển không gian tên phân cấp là một nỗ lực nhằm giải quyết vấn đề này). Để khám phá thêm về ResourceQuotas, hãy cùng khám phá chúng trong thực tế. Ví dụ sau đây hiển thị ResourceQuota giới hạn Không gian tên tiêu thụ tối đa 1 CPU và 512 MiB bộ nhớ:

```
apiVersion: v1
kind: ResourceQuota
metadata:
  name: cpu-mem
  namespace: app1
spec:
  hard:
    requests.cpu: "1"
    requests.memory: 512Mi
    limits.cpu: "1"
    limits.memory: 512Mi
```

Khi các Pod trong Không gian tên `app1` bắt đầu được lên lịch, hạn ngạch sẽ được sử dụng tương ứng. Ví dụ: nếu chúng ta tạo một Pod yêu cầu 0,5 CPU và 256 MiB, chúng ta có thể thấy hạn ngạch được cập nhật như sau:

```
$ kubectl describe resourcequota cpu-mem
Name:            cpu-mem
Namespace:       app1
Resource         Used   Hard
--------         ----   ----
limits.cpu       500m   1
limits.memory    512Mi  512Mi
requests.cpu     500m   1
requests.memory  512Mi  512Mi
```

Các nỗ lực tiêu thụ tài nguyên vượt quá hạn ngạch đã định cấu hình sẽ bị chặn bởi bộ điều khiển tiếp nhận, như được hiển thị trong thông báo lỗi sau. Trong trường hợp này, chúng tôi đã cố gắng sử dụng 2 CPU và 2 GiB bộ nhớ nhưng bị giới hạn bởi hạn ngạch:

```
$ kubectl apply -f my-app.yaml
Error from server (Forbidden):
  error when creating "my-app.yaml": pods "my-app" is forbidden:
    exceeded quota: cpu-mem,
      requested: limits.cpu=2,limits.memory=2Gi,
                 requests.cpu=2,requests.memory=2Gi,
      used: limits.cpu=0,limits.memory=0,
                 requests.cpu=0,requests.memory=0,
      limited: limits.cpu=1,limits.memory=512Mi,
                 requests.cpu=1,requests.memory=512Mi
```

Như bạn có thể thấy, ResourceQuotas cung cấp cho bạn khả năng kiểm soát cách người thuê sử dụng tài nguyên cụm. Chúng rất quan trọng khi chạy một cụm nhiều đối tượng thuê vì chúng đảm bảo các đối tượng thuê có thể chia sẻ tài nguyên hạn chế của cụm một cách an toàn. **Webhook tuyển sinh** Kubernetes có một bộ bộ điều khiển tiếp nhận tích hợp sẵn mà bạn có thể sử dụng để thực thi chính sách.  Chức năng ResourceQuota mà chúng ta vừa đề cập được triển khai bằng bộ điều khiển tiếp nhận. Mặc dù bộ điều khiển tích hợp sẵn giúp giải quyết các trường hợp sử dụng phổ biến nhưng chúng tôi thường nhận thấy rằng các tổ chức cần mở rộng lớp tiếp nhận để cách ly và hạn chế hơn nữa đối tượng thuê.

Xác thực và thay đổi webhook tuyển sinh là cơ chế cho phép bạn đưa logic tùy chỉnh vào quy trình tuyển sinh. Chúng tôi sẽ không đi sâu vào chi tiết triển khai của các webhook này vì chúng tôi đã đề cập đến chúng trong Chương 8. Thay vào đó, chúng tôi sẽ khám phá một số trường hợp sử dụng nhiều đối tượng thuê mà chúng tôi đã giải quyết trong trường bằng các webhook nhập học tùy chỉnh:

*Nhãn được tiêu chuẩn hóa* Bạn có thể thực thi một bộ nhãn tiêu chuẩn trên tất cả các đối tượng API bằng cách sử dụng webhook xác thực tiếp nhận.  Ví dụ: bạn có thể yêu cầu tất cả tài nguyên phải có nhãn `owner`.  Việc có một bộ nhãn tiêu chuẩn rất hữu ích vì các nhãn cung cấp cách truy vấn cụm và thậm chí hỗ trợ các tính năng cấp cao hơn, chẳng hạn như chính sách mạng và các ràng buộc lập lịch.

*Các trường yêu cầu* Giống như thực thi một bộ nhãn tiêu chuẩn, bạn có thể sử dụng webhook nhập học xác thực để đánh dấu các trường của một số tài nguyên nhất định theo yêu cầu.  Ví dụ: bạn có thể yêu cầu tất cả đối tượng thuê đặt trường `https` cho tài nguyên Ingress của họ.  Hoặc có thể yêu cầu người thuê luôn đặt các thăm dò mức độ sẵn sàng và hoạt động trong thông số kỹ thuật Pod của họ.

*Đặt lan can* Kubernetes có rất nhiều tính năng mà bạn có thể muốn hạn chế hoặc thậm chí vô hiệu hóa. Webhooks cho phép bạn đặt rào chắn xung quanh chức năng cụ thể. Các ví dụ bao gồm vô hiệu hóa các loại Dịch vụ cụ thể (ví dụ: NodePort), không cho phép bộ chọn nút, kiểm soát tên máy chủ Ingress và các loại khác.

*Hạn mức tài nguyên MultiNamespace* Chúng tôi đã gặp các trường hợp trong lĩnh vực mà các tổ chức cần thực thi hạn ngạch tài nguyên trên nhiều Không gian tên.  Bạn có thể sử dụng webhook/bộ điều khiển tuyển sinh tùy chỉnh để triển khai chức năng này, vì đối tượng ResourceQuota trong Kubernetes nằm trong phạm vi Không gian tên.

Nhìn chung, webhook tuyển sinh là một cách tuyệt vời để thực thi chính sách tùy chỉnh trong cụm nhiều đối tượng thuê của bạn.  Và sự xuất hiện của các công cụ chính sách như Open Policy Agent (OPA) và Kyverno khiến việc triển khai chúng trở nên đơn giản hơn.  Hãy cân nhắc việc tận dụng các công cụ như vậy để cô lập và hạn chế đối tượng thuê trong cụm của bạn.

## API Priority and Fairness

Tính năng Ưu tiên và Công bằng API trong Kubernetes là một cơ chế khác mà bạn có thể tận dụng để cách ly các đối tượng thuê ở lớp mặt phẳng điều khiển.  Tính năng này giúp máy chủ API không bị quá tải bằng cách giới hạn số lượng yêu cầu đồng thời mà nó xử lý theo chính sách có thể định cấu hình.

Máy chủ API nằm ở trung tâm của chức năng mặt phẳng điều khiển. Nếu một người thuê làm quá tải nó, điều này có thể gây ra hậu quả đáng kể cho những người thuê khác. Khả năng Ưu tiên và Công bằng API có thể ngăn cản mọi nỗ lực từ đối tượng thuê độc hại hoặc ứng dụng khách API có lỗi gây ra tình trạng quá tải này. Thay vào đó, các yêu cầu của khách hàng được xếp hàng đợi hoặc bị từ chối theo chính sách đã định cấu hình.

Tính năng Ưu tiên và Công bằng API tương đối mới. Tính đến thời điểm viết bài này, tính năng này đang ở giai đoạn alpha và chúng tôi vẫn chưa thấy nó được triển khai trên thực tế. Vì vậy, chúng tôi khuyên bạn nên tạm dừng kích hoạt nó trừ khi bạn có lý do chính đáng để sử dụng nó. Ngay cả khi đó, nếu bạn thấy mình cần khả năng này, chúng tôi vẫn khuyến khích bạn đánh giá xem liệu việc chạy nhiều cụm thay vì tận dụng khả năng này có dẫn đến việc triển khai đơn giản hơn hay không.

### Yêu cầu và giới hạn tài nguyên

Kubernetes lên lịch khối lượng công việc trên một nhóm nút cụm dùng chung.  Thông thường, khối lượng công việc từ những người thuê khác nhau được lên lịch trên cùng một nút và do đó chia sẻ tài nguyên của nút đó. Đảm bảo rằng các tài nguyên được chia sẻ một cách công bằng là một trong những mối quan tâm quan trọng nhất khi chạy nền tảng nhiều bên thuê. Nếu không, các đối tượng thuê có thể ảnh hưởng tiêu cực đến các đối tượng thuê khác được đặt cùng vị trí trên cùng một nút. Các yêu cầu và giới hạn tài nguyên trong Kubernetes là cơ chế tách biệt các đối tượng thuê với nhau khi tính toán tài nguyên. Các yêu cầu tài nguyên thường được thực hiện ở cấp bộ lập lịch Kubernetes (các yêu cầu CPU cũng được phản ánh trong thời gian chạy, như chúng ta sẽ thấy sau).  Ngược lại, giới hạn tài nguyên được triển khai ở cấp nút bằng cách sử dụng các nhóm điều khiển Linux (cgroups) và Bộ lập lịch hoàn toàn công bằng (CFS) của Linux.

Mặc dù các yêu cầu và giới hạn cung cấp sự cách ly đầy đủ cho khối lượng công việc sản xuất, nhưng cần biết rằng sự cách ly này không nghiêm ngặt như cách ly do hypervisor cung cấp. Việc loại bỏ hoàn toàn triệu chứng ồn ào của hàng xóm khỏi khối lượng công việc có thể là một thách thức trong môi trường chứa đựng. Hãy chắc chắn thử nghiệm và hiểu ý nghĩa của nhiều khối lượng công việc đang tải trên một nút Kubernetes nhất định.

Ngoài việc cung cấp khả năng cách ly tài nguyên, các yêu cầu và giới hạn tài nguyên còn xác định lớp Chất lượng dịch vụ (QoS) của Pod. Lớp QoS rất quan trọng vì nó xác định thứ tự kubelet sẽ loại bỏ các Pod khi một nút sắp hết tài nguyên. Kubernetes cung cấp các lớp QoS sau:

*Được đảm bảo* Các nhóm có giới hạn CPU bằng với yêu cầu CPU và giới hạn bộ nhớ bằng với yêu cầu bộ nhớ. Điều này phải đúng trên tất cả các vùng chứa. Kubelet hiếm khi loại bỏ các Pod được đảm bảo.

*Có thể nổ* Các nhóm không đủ điều kiện là Được đảm bảo và có ít nhất một vùng chứa yêu cầu CPU hoặc bộ nhớ.  Kubelet loại bỏ các Burstable Pod dựa trên số lượng nguồn tài nguyên họ đang tiêu thụ vượt quá yêu cầu của họ.  Các nhóm vượt quá yêu cầu của chúng sẽ bị loại bỏ trước khi các Nhóm vượt quá yêu cầu của chúng.

*Nỗ lực tốt nhất* Các nhóm không có giới hạn hoặc yêu cầu về CPU hoặc bộ nhớ. Các Pod này hoạt động trên cơ sở “nỗ lực tốt nhất”. Họ là những người đầu tiên bị kubelet đuổi khỏi nhà.

Việc trục xuất nhóm là một quá trình phức tạp. Ngoài việc sử dụng các lớp QoS để xếp hạng Pod, kubelet còn xem xét mức độ ưu tiên của Pod khi đưa ra quyết định trục xuất.  Tài liệu Kubernetes có một bài viết xuất sắc thảo luận chi tiết hơn về cách xử lý “Hết tài nguyên”.

Bây giờ chúng ta đã biết rằng các yêu cầu và giới hạn tài nguyên mang lại sự cô lập cho đối tượng thuê và xác định lớp QoS của Pod, hãy đi sâu vào chi tiết về các yêu cầu và giới hạn tài nguyên. Mặc dù Kubernetes hỗ trợ yêu cầu và giới hạn các tài nguyên khác nhau, chúng ta sẽ tập trung thảo luận về CPU và bộ nhớ, những tài nguyên thiết yếu mà tất cả khối lượng công việc cần trong thời gian chạy. Trước tiên hãy thảo luận về các yêu cầu và giới hạn bộ nhớ. Mỗi vùng chứa trong Pod có thể chỉ định các yêu cầu và giới hạn bộ nhớ.  Khi yêu cầu bộ nhớ được đặt, bộ lập lịch sẽ cộng chúng lại để nhận yêu cầu bộ nhớ tổng thể của Pod. Với thông tin này, bộ lập lịch sẽ tìm thấy một nút có đủ dung lượng bộ nhớ để lưu trữ Pod. Nếu không có nút cụm nào có đủ bộ nhớ thì Pod vẫn ở trạng thái chờ xử lý. Tuy nhiên, sau khi được lên lịch, các vùng chứa trong Pod sẽ được đảm bảo dung lượng bộ nhớ được yêu cầu.

Yêu cầu bộ nhớ của Pod thể hiện giới hạn dưới được đảm bảo cho tài nguyên bộ nhớ. Tuy nhiên, chúng có thể tiêu thụ thêm bộ nhớ nếu nó có sẵn trên nút. Đây là vấn đề vì Pod sử dụng bộ nhớ mà người lập lịch trình có thể gán cho khối lượng công việc hoặc đối tượng thuê khác. Khi một Pod mới được lên lịch trên cùng một nút, các Pod có thể tranh giành bộ nhớ.  Để đáp ứng các yêu cầu bộ nhớ của cả hai Pod, Pod tiêu thụ bộ nhớ cao hơn yêu cầu của nó sẽ bị chấm dứt.  Hình 12-3 mô tả quá trình này.

![Hình](/img/p386-97.jpg)

*Hình 12-3. Pod tiêu thụ bộ nhớ vượt quá yêu cầu của nó sẽ bị chấm dứt để lấy lại bộ* *nhớ cho Pod mới.*

Để kiểm soát lượng bộ nhớ mà đối tượng thuê có thể sử dụng, chúng tôi phải bao gồm các giới hạn bộ nhớ đối với khối lượng công việc, điều này thực thi giới hạn trên về lượng bộ nhớ có sẵn cho một khối lượng công việc nhất định.  Nếu khối lượng công việc cố gắng tiêu thụ bộ nhớ vượt quá giới hạn thì khối lượng công việc sẽ bị chấm dứt. Điều này là do bộ nhớ là tài nguyên không thể nén được. Không có cách nào để điều tiết bộ nhớ và do đó quá trình này phải kết thúc khi bộ nhớ của nút đang bị tranh chấp. Đoạn mã sau đây hiển thị một vùng chứa đã bị hết bộ nhớ (OOMKilled).  Lưu ý “Lý do” trong phần “Trạng thái cuối cùng” của đầu ra:

```
$ kubectl describe pod memory
Name:         memory
Namespace:    default
Priority:     0
... <snip> ...
Containers:
  stress:
    ... <snip> ...
    Last State:     Terminated
      Reason:       OOMKilled
      Exit Code:    1
      Started:      Fri, 23 Oct 2020 10:11:51 -0400
      Finished:     Fri, 23 Oct 2020 10:11:56 -0400
    Ready:          True
    Restart Count:  1
    Limits:
      memory:  100Mi
    Requests:
      memory:     100Mi
```

Một câu hỏi phổ biến mà chúng tôi gặp phải trong lĩnh vực này là liệu người ta có nên cho phép đối tượng thuê đặt giới hạn bộ nhớ cao hơn yêu cầu hay không.  Nói cách khác, liệu các nút có nên được đăng ký vượt mức trên bộ nhớ hay không.  Câu hỏi này tập trung vào sự cân bằng giữa mật độ nút và độ ổn định. Khi bạn đăng ký vượt mức các nút của mình, bạn sẽ tăng mật độ nút nhưng làm giảm độ ổn định của khối lượng công việc.  Như chúng ta đã thấy, khối lượng công việc tiêu thụ bộ nhớ cao hơn yêu cầu của chúng sẽ bị chấm dứt khi bộ nhớ bị tranh chấp. Trong hầu hết các trường hợp, chúng tôi khuyến khích các nhóm nền tảng tránh đăng ký quá mức các nút vì họ thường coi tính ổn định quan trọng hơn các nút đóng gói chặt chẽ.  Điều này đặc biệt xảy ra trong các cụm lưu trữ khối lượng công việc sản xuất. Bây giờ chúng ta đã đề cập đến các yêu cầu và giới hạn bộ nhớ, hãy chuyển cuộc thảo luận của chúng ta sang CPU. Ngược lại với bộ nhớ, CPU là tài nguyên có thể nén được.  Bạn có thể điều tiết các quá trình khi CPU đang bị tranh chấp. Vì lý do này, các yêu cầu và giới hạn CPU phức tạp hơn các yêu cầu và giới hạn bộ nhớ.

Các yêu cầu và giới hạn CPU được chỉ định bằng cách sử dụng các đơn vị CPU. Trong hầu hết các trường hợp, 1 đơn vị CPU tương đương với 1 lõi CPU. Các yêu cầu và giới hạn có thể ở dạng phân số (ví dụ: 0,5 CPU) và chúng có thể được biểu thị bằng mili giây bằng cách thêm hậu tố `m`.  1 đơn vị CPU bằng 1000m CPU.

Khi các thùng chứa trong Pod chỉ định các yêu cầu CPU, bộ lập lịch sẽ tìm một nút có đủ dung lượng để đặt Pod.  Sau khi được đặt, kubelet sẽ chuyển đổi các đơn vị CPU được yêu cầu thành các nhóm CPU chia sẻ. Chia sẻ CPU là một cơ chế trong nhân Linux cấp thời gian CPU cho các nhóm (tức là các quy trình trong nhóm). Sau đây là các khía cạnh quan trọng của việc chia sẻ CPU cần ghi nhớ:

- Chia sẻ CPU là tương đối.  1000 lượt chia sẻ CPU không có nghĩa là 1 lõi CPU hoặc 1000 lõi CPU.  Thay vào đó, dung lượng CPU được chia tỷ lệ cho tất cả các nhóm theo tỷ lệ chia sẻ tương đối của chúng. Ví dụ, hãy xem xét hai quá trình trong các nhóm khác nhau. Nếu quy trình 1 (P1) có 2000 lượt chia sẻ và quy trình 2 (P2) có 1000 lượt chia sẻ thì P1 sẽ nhận được thời gian CPU gấp đôi P2.
- Chia sẻ CPU chỉ có hiệu lực khi CPU đang bị tranh chấp. Nếu CPU không được sử dụng hết, các quy trình sẽ không được điều chỉnh và có thể tiêu tốn thêm chu kỳ CPU.  Theo ví dụ trước, P1 sẽ nhận được gấp đôi thời gian CPU so với P2 khi CPU bận 100%.

Chia sẻ CPU (yêu cầu CPU) cung cấp sự cách ly tài nguyên CPU cần thiết để chạy các đối tượng thuê khác nhau trên cùng một nút. Chỉ cần người thuê khai báo các yêu cầu CPU, dung lượng CPU sẽ được chia sẻ theo các yêu cầu đó.  Do đó, những người thuê nhà không thể ngăn cản những người thuê nhà khác nhận được thời gian sử dụng CPU. Giới hạn CPU hoạt động khác nhau.  Họ đặt giới hạn trên về thời gian CPU mà mỗi vùng chứa có thể sử dụng.  Kubernetes tận dụng tính năng kiểm soát băng thông của Bộ lập lịch hoàn toàn công bằng (CFS) để thực hiện các giới hạn CPU. Kiểm soát băng thông CFS sử dụng khoảng thời gian để hạn chế mức tiêu thụ CPU. Mỗi vùng chứa nhận được hạn ngạch trong khoảng thời gian có thể định cấu hình. Hạn ngạch xác định lượng thời gian CPU có thể được tiêu thụ trong mỗi khoảng thời gian.  Nếu container hết hạn mức thì container sẽ bị điều tiết trong thời gian còn lại.

Theo mặc định, Kubernetes đặt khoảng thời gian là 100 ms. Một thùng chứa có giới hạn 0,5 CPU sẽ nhận được 50 ms thời gian CPU cứ sau 100 ms, như được mô tả trong Hình 12-4. Một vùng chứa có giới hạn 3 CPU sẽ nhận được 300 mili giây thời gian CPU trong mỗi khoảng thời gian 100 mili giây, cho phép vùng chứa tiêu thụ hiệu quả tối đa 3 CPU cứ sau 100 mili giây.

![Hình](/img/p388-98.jpg)

*Hình 12-4. Mức tiêu thụ CPU và điều tiết quá trình đang chạy trong một nhóm có* *thời gian CFS là 100 mili giây và hạn ngạch CPU là 50 mili giây.*

Do tính chất của các giới hạn CPU, đôi khi chúng có thể dẫn đến hành vi đáng ngạc nhiên hoặc hiện tượng điều tiết không mong muốn. Đây thường là trường hợp trong các ứng dụng đa luồng có thể sử dụng toàn bộ hạn ngạch vào đầu giai đoạn.  Ví dụ: một thùng chứa có giới hạn 1 CPU sẽ nhận được 100 ms thời gian CPU cứ sau 100 ms. Giả sử vùng chứa có 5 luồng sử dụng CPU, vùng chứa sẽ tiêu thụ hạn ngạch 100 mili giây trong 20 mili giây và được điều chỉnh trong 80 mili giây còn lại. Điều này được mô tả trong Hình 12-5.

![Hình](/img/p389-99.jpg)

*Hình 12-5. Ứng dụng đa luồng tiêu tốn toàn bộ hạn ngạch CPU trong 20 mili* *giây đầu tiên của khoảng thời gian 100 mili giây.*

Việc thực thi các giới hạn CPU rất hữu ích để giảm thiểu sự thay đổi về hiệu suất của ứng dụng, đặc biệt khi chạy nhiều bản sao trên các nút khác nhau. Sự thay đổi về hiệu suất này xuất phát từ thực tế là nếu không có giới hạn CPU, các bản sao có thể bùng nổ và tiêu tốn chu kỳ CPU nhàn rỗi *có thể* có sẵn tại các thời điểm khác nhau. Bằng cách đặt giới hạn CPU bằng với yêu cầu CPU, bạn sẽ loại bỏ sự thay đổi khi khối lượng công việc nhận được chính xác CPU mà chúng yêu cầu. (Google và IBM đã xuất bản một báo cáo chuyên sâu xuất sắc thảo luận chi tiết hơn về việc kiểm soát băng thông CFS.) Tương tự như vậy, giới hạn CPU đóng một vai trò quan trọng trong việc kiểm tra hiệu suất và đo điểm chuẩn.  Nếu không có bất kỳ giới hạn CPU nào, điểm chuẩn của bạn sẽ tạo ra kết quả không thuyết phục, vì CPU có sẵn cho khối lượng công việc của bạn sẽ thay đổi dựa trên các nút nơi chúng được lên lịch và lượng CPU nhàn rỗi có sẵn.

Nếu khối lượng công việc của bạn yêu cầu quyền truy cập có thể dự đoán được vào CPU (ví dụ: các ứng dụng nhạy cảm với độ trễ), việc đặt giới hạn CPU bằng với yêu cầu CPU sẽ rất hữu ích.  Mặt khác, việc đặt giới hạn trên cho chu kỳ CPU là không cần thiết. Khi tài nguyên CPU trên một nút đang bị tranh chấp, cơ chế chia sẻ CPU sẽ đảm bảo rằng khối lượng công việc nhận được phần thời gian CPU hợp lý, theo yêu cầu CPU của vùng chứa chúng.  Khi CPU không bị tranh chấp, các chu kỳ CPU nhàn rỗi sẽ không bị lãng phí vì khối lượng công việc sẽ tiêu thụ chúng một cách có cơ hội.

### Lỗi hạt nhân Linux ảnh hưởng đến giới hạn CPU Kubernetes

Một vấn đề khác với giới hạn CPU là lỗi nhân Linux làm điều tiết các vùng chứa một cách không cần thiết.  Điều này có tác động đáng kể đến khối lượng công việc nhạy cảm với độ trễ, chẳng hạn như dịch vụ web.  Để tránh sự cố này, người dùng Kubernetes đã sử dụng các cách giải quyết khác nhau, bao gồm:

- Xóa giới hạn CPU khỏi thông số kỹ thuật của Pod
- Vô hiệu hóa việc thực thi giới hạn CPU bằng cách đặt cờ kubelet `--cpu-cfs-` `quota=false`
- Giảm khoảng thời gian CFS xuống 5–10ms bằng cách đặt cờ kubelet `--cpu-cfs-`

```
quota-period
```

Tùy thuộc vào phiên bản nhân Linux của bạn, bạn có thể không phải triển khai các cách giải quyết này vì lỗi đã được sửa trong phiên bản 5.4 của nhân Linux và được chuyển ngược về phiên bản 4.14.154+, 4.19.84+ và 5.3.9+. Nếu bạn cần thực thi các giới hạn CPU, hãy cân nhắc nâng cấp phiên bản nhân Linux của mình để tránh lỗi này.

### Chính sách mạng

Trong hầu hết các hoạt động triển khai, Kubernetes giả định tất cả các Pod chạy trên nền tảng đều có thể giao tiếp với nhau.  Như bạn có thể tưởng tượng, lập trường này có vấn đề đối với các cụm nhiều đối tượng thuê, nơi bạn có thể muốn thực thi cách ly cấp độ mạng giữa các đối tượng thuê.  API NetworkPolicy là cơ chế bạn có thể tận dụng để đảm bảo các đối tượng thuê được tách biệt với nhau ở lớp mạng.

Chúng tôi đã khám phá Chính sách mạng trong Chương 5, trong đó chúng tôi đã thảo luận về vai trò của các phần bổ trợ Giao diện mạng container (CNI) trong việc thực thi các chính sách mạng. Trong phần này, chúng ta sẽ thảo luận về mô hình chính sách mạng *từ chối tất cả* mặc định, một cách tiếp cận phổ biến đối với Chính sách Mạng, đặc biệt là trong các cụm nhiều đối tượng thuê.

Với tư cách là nhà điều hành nền tảng, bạn có thể thiết lập chính sách mạng từ chối tất cả mặc định trên toàn bộ cụm. Bằng cách đó, bạn có lập trường mạnh mẽ nhất về an ninh và cách ly mạng, vì người thuê hoàn toàn bị cô lập ngay khi họ tham gia vào nền tảng. Hơn nữa, bạn hướng đối tượng thuê đến một mô hình trong đó họ phải khai báo các tương tác mạng trong khối lượng công việc của họ, điều này giúp cải thiện tính bảo mật mạng cho ứng dụng của họ.

Khi nói đến việc triển khai chính sách từ chối tất cả mặc định, bạn có thể đi theo hai con đường khác nhau, mỗi con đường đều có ưu và nhược điểm. Cách tiếp cận đầu tiên tận dụng API NetworkPolicy có sẵn trong Kubernetes.  Vì đây là API cốt lõi nên việc triển khai này có thể di chuyển được trên các phần bổ trợ CNI khác nhau. Tuy nhiên, do đối tượng NetworkPolicy nằm trong phạm vi Không gian tên, nên nó yêu cầu bạn tạo và quản lý nhiều từ chối tất cả mặc định.

Tài nguyên NetworkPolicy, một tài nguyên cho mỗi Không gian tên. Ngoài ra, vì đối tượng thuê cần có quyền tạo đối tượng NetworkPolicy của riêng mình nên bạn phải triển khai các biện pháp kiểm soát bổ sung (thường thông qua webhooks đăng nhập, như đã thảo luận trước đó) để ngăn đối tượng thuê sửa đổi hoặc xóa chính sách từ chối tất cả mặc định.  Đoạn mã sau hiển thị một đối tượng NetworkPolicy từ chối tất cả mặc định. Bộ chọn Pod trống sẽ chọn tất cả các Pod trong Không gian tên:

```
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny-all
  namespace: tenant-a
spec:
  podSelector: {}
  policyTypes:
  - Ingress
  - Egress
```

Cách tiếp cận khác là tận dụng Định nghĩa tài nguyên tùy chỉnh (CRD) dành riêng cho trình cắm CNI.  Một số plug-in CNI, chẳng hạn như Antrea, Calico và Cilium, cung cấp CRD cho phép bạn chỉ định chính sách mạng cấp cụm hoặc “toàn cầu”. Các CRD này giúp bạn giảm bớt độ phức tạp trong việc triển khai và quản lý của chính sách từ chối tất cả mặc định, nhưng chúng ràng buộc bạn với một trình cắm CNI cụ thể.  Đoạn mã sau hiển thị một ví dụ về Calico GlobalNetworkPolicy CRD triển khai chính sách từ chối tất cả mặc định:

```
apiVersion: projectcalico.org/v3
kind: GlobalNetworkPolicy
metadata:
  name: default-deny
spec:
  selector: all()
  types:
  - Ingress
  - Egress
```

Thông thường, việc triển khai chính sách mạng từ chối tất cả mặc định sẽ tạo ra các ngoại lệ để cho phép lưu lượng truy cập mạng cơ bản, chẳng hạn như truy vấn DNS tới máy chủ DNS của cụm.  Ngoài ra, chúng không được áp dụng cho Không gian tên hệ thống kube và bất kỳ Không gian tên cấp hệ thống nào khác để ngăn chặn việc phá vỡ cụm. Đoạn mã YAML trong mã trước đó không giải quyết được những lo ngại này.

Như với hầu hết các lựa chọn, việc sử dụng đối tượng NetworkPolicy tích hợp hay CRD đều dẫn đến sự cân bằng giữa tính di động và tính đơn giản.  Theo kinh nghiệm của mình, chúng tôi nhận thấy rằng sự đơn giản có được bằng cách tận dụng CRD dành riêng cho CNI thường đáng để đánh đổi, vì việc chuyển đổi các phần bổ trợ CNI là một sự kiện không phổ biến.  Như đã nói, bạn có thể không phải đưa ra lựa chọn này trong tương lai, vì Kubernetes

Nhóm lợi ích đặc biệt về mạng (sig-network) đang xem xét phát triển API chính sách mạng để hỗ trợ các chính sách mạng có phạm vi cụm.

Khi chính sách từ chối tất cả mặc định được áp dụng, người thuê có trách nhiệm chọc các lỗ hổng trên kết cấu mạng để đảm bảo ứng dụng của họ có thể hoạt động.  Họ đạt được điều này bằng cách sử dụng tài nguyên NetworkPolicy, trong đó họ chỉ định các quy tắc đầu vào và đầu ra áp dụng cho khối lượng công việc của mình. Ví dụ: đoạn mã sau hiển thị NetworkPolicy có thể được áp dụng cho dịch vụ web. Nó cho phép lưu lượng truy cập vào hoặc đến từ giao diện người dùng web và cho phép lưu lượng truy cập đi ra hoặc đi vào cơ sở dữ liệu của nó:

```
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: webservice
  namespace: reservations
spec:
  podSelector:
    matchLabels:
      role: webservice
  policyTypes:
  - Ingress
  - Egress
  ingress:
  - from:
    - podSelector:
        matchLabels:
          role: frontend
    ports:
    - protocol: TCP
      port: 8080
  egress:
  - to:
    - podSelector:
        role: database
    ports:
    - protocol: TCP
      port: 3306
```

Thực thi chính sách mạng từ chối tất cả mặc định là một cơ chế cách ly đối tượng thuê quan trọng. Khi bạn xây dựng nền tảng của mình trên Kubernetes, chúng tôi đặc biệt khuyến khích bạn làm theo mô hình này, đặc biệt nếu bạn dự định lưu trữ nhiều đối tượng thuê.

### Chính sách bảo mật nhóm

Chính sách bảo mật nhóm (PSP) là một cơ chế quan trọng khác để đảm bảo người thuê có thể cùng tồn tại an toàn trên cùng một cụm. PSP kiểm soát các thông số bảo mật quan trọng của Pod trong thời gian chạy, chẳng hạn như khả năng chạy dưới dạng đặc quyền, truy cập khối lượng máy chủ, liên kết với mạng máy chủ, v.v. Nếu không có PSP (hoặc cơ chế thực thi chính sách tương tự), khối lượng công việc có thể tự do thực hiện hầu như mọi thứ trên nút cụm.

Kubernetes thực thi hầu hết các biện pháp kiểm soát được triển khai thông qua PSP bằng bộ điều khiển tiếp nhận. (Quy tắc yêu cầu người dùng không phải root đôi khi được thực thi bởi kubelet, xác minh người dùng thời gian chạy của vùng chứa sau khi tải xuống hình ảnh.) Sau khi bộ điều khiển tiếp nhận được bật, các nỗ lực tạo Pod sẽ bị chặn trừ khi chúng được PSP cho phép.  Ví dụ 12-1 cho thấy một PSP hạn chế mà chúng tôi thường xác định là chính sách *mặc định* trong các cụm nhiều đối tượng thuê. *Ví dụ 12-1. Mẫu PodSecurityPolicy hạn chế*

```
apiVersion: policy/v1beta1
kind: PodSecurityPolicy
metadata:
  name: default
  annotations:
    seccomp.security.alpha.kubernetes.io/allowedProfileNames: |
      'docker/default,runtime/default'
    apparmor.security.beta.kubernetes.io/allowedProfileNames: 'runtime/default'
    seccomp.security.alpha.kubernetes.io/defaultProfileName:  'runtime/default'
    apparmor.security.beta.kubernetes.io/defaultProfileName:  'runtime/default'
spec:
  privileged: false
  allowPrivilegeEscalation: false
  requiredDropCapabilities:
    - ALL
  volumes:
    - 'configMap'
    - 'emptyDir'
    - 'projected'
    - 'secret'
    - 'downwardAPI'
    - 'persistentVolumeClaim'
  hostNetwork: false
  hostIPC: false
  hostPID: false
  runAsUser:
    rule: 'MustRunAsNonRoot'
  seLinux:
    rule: 'RunAsAny'
  supplementalGroups:
    rule: 'MustRunAs'
    ranges:
      - min: 1
        max: 65535
  fsGroup:
    rule: 'MustRunAs'
    ranges:
      - min: 1
        max: 65535
  readOnlyRootFilesystem: false
```

Không cho phép các container đặc quyền.

Kiểm soát loại âm lượng mà Pod có thể sử dụng.

Ngăn các Pod liên kết với ngăn xếp mạng của máy chủ cơ bản.

Đảm bảo rằng các container chạy với tư cách là người dùng không phải root.

Chính sách này giả định các nút đang sử dụng AppArmor thay vì SELinux. Chỉ định ID nhóm được phép mà vùng chứa có thể sử dụng.  Gid gốc (0) không được phép.

Kiểm soát ID nhóm được áp dụng cho các ổ đĩa. Gid gốc (0) không được phép.

Sự tồn tại của một PSP cho phép Pod là chưa đủ để Pod được thừa nhận. Pod cũng phải được phép  *sử dụng* PSP.  Việc ủy quyền PSP được xử lý bằng RBAC. Nhóm có thể sử dụng PSP nếu Tài khoản dịch vụ của họ được phép sử dụng nó. Pod cũng có thể sử dụng PSP nếu tác nhân tạo Pod được phép sử dụng PSP. Tuy nhiên, do Pod hiếm khi được tạo bởi người dùng cụm nên sử dụng Tài khoản dịch vụ để ủy quyền PSP là cách tiếp cận phổ biến hơn.  Đoạn mã sau hiển thị Vai trò và Ràng buộc vai trò cho phép Tài khoản dịch vụ sử dụng PSP cụ thể có tên `sample-psp`:

```
kind: Role
apiVersion: rbac.authorization.k8s.io/v1
metadata:
  name: sample-psp
rules:
- apiGroups: ['policy']
  resources: ['podsecuritypolicies']
  resourceNames: ['sample-psp']
  verbs: ['use']
---
apiVersion: rbac.authorization.k8s.io/v1beta1
kind: RoleBinding
metadata:
  name: sample-psp
subjects:
- kind: ServiceAccount
  name: my-app
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: sample-psp
```

Trong hầu hết các trường hợp, nhóm nền tảng chịu trách nhiệm tạo và quản lý PSP cũng như cho phép người thuê sử dụng chúng.  Khi bạn thiết kế các chính sách, hãy luôn tuân theo nguyên tắc đặc quyền tối thiểu. Chỉ cho phép nhóm đặc quyền và khả năng tối thiểu cần thiết để Pod hoàn thành công việc của mình.  Để bắt đầu, chúng tôi thường khuyên bạn nên tạo các chính sách sau:

*Mặc định* Chính sách mặc định có thể được sử dụng bởi tất cả người thuê trên cụm. Đây phải là một chính sách hạn chế chặn tất cả các hoạt động đặc quyền, loại bỏ tất cả các khả năng của Linux, không cho phép chạy với tư cách người dùng root, v.v. (Xem Ví dụ 12-1 để biết định nghĩa YAML của chính sách này.) Để đặt chính sách này làm chính sách mặc định, bạn có thể ủy quyền cho tất cả các Pod trong cụm sử dụng PSP này bằng cách sử dụng ClusterRole và ClusterRoleBinding.

*Hệ thống Kube* Chính sách hệ thống kube dành cho các thành phần hệ thống tồn tại trong Không gian tên hệ thống kube. Do tính chất của các thành phần này, chính sách này cần dễ dàng hơn chính sách mặc định.  Ví dụ: nó phải cho phép Pod gắn kết các tập `hostPath` và chạy bằng root. Ngược lại với chính sách mặc định, ủy quyền RBAC đạt được bằng cách sử dụng RoleBinding trong phạm vi tất cả các Tài khoản dịch vụ trong Không gian tên hệ thống kube.

*Kết nối mạng* Chính sách mạng hướng tới các thành phần mạng của cụm, chẳng hạn như trình cắm CNI. Các Pod này thậm chí còn yêu cầu nhiều đặc quyền hơn để thao tác với ngăn xếp mạng của các nút cụm. Để tách biệt chính sách này với các Pod kết nối mạng, hãy tạo RoleBinding chỉ cho phép các Tài khoản dịch vụ Pod kết nối mạng sử dụng chính sách này.

Với những chính sách này, người thuê có thể triển khai khối lượng công việc không có đặc quyền vào cụm.  Nếu có khối lượng công việc cần đặc quyền bổ sung, bạn phải xác định xem liệu bạn có thể chấp nhận rủi ro khi chạy khối lượng công việc có đặc quyền đó trong cùng một cụm hay không. Nếu vậy, hãy tạo một chính sách khác phù hợp với khối lượng công việc đó. Cấp các đặc quyền theo yêu cầu của khối lượng công việc và chỉ ủy quyền cho Tài khoản dịch vụ của khối lượng công việc đó sử dụng PSP. PSP là một cơ chế thực thi quan trọng trong nền tảng nhiều bên thuê.  Họ kiểm soát những gì đối tượng thuê có thể và không thể thực hiện trong thời gian chạy vì chúng chạy cùng với những đối tượng thuê khác trên các nút chia sẻ. Khi xây dựng nền tảng của mình, bạn nên tận dụng PSP để đảm bảo những người thuê được cách ly và bảo vệ lẫn nhau.

Cộng đồng Kubernetes đang thảo luận về khả năng loại bỏ API PodSecurityPolicy và bộ điều khiển tiếp nhận khỏi dự án cốt lõi. Nếu bị xóa, bạn có thể tận dụng công cụ chính sách như Open Policy Agent hoặc Kyverno để triển khai chức năng tương tự.

### Dịch vụ nền tảng nhiều bên thuê

Ngoài việc cách ly mặt phẳng điều khiển và mặt phẳng khối lượng công việc Kubernetes, bạn có thể thực thi cách ly trong các dịch vụ khác nhau mà bạn cung cấp trên nền tảng.  Chúng bao gồm các dịch vụ như ghi nhật ký, giám sát, xâm nhập, v.v. Yếu tố quyết định quan trọng trong việc triển khai sự cô lập này là công nghệ bạn sử dụng để cung cấp dịch vụ. Trong một số trường hợp, công cụ hoặc công nghệ có thể hỗ trợ sử dụng đa dạng ngay lập tức, giúp đơn giản hóa rất nhiều việc triển khai của bạn. Một cân nhắc quan trọng khác cần thực hiện là liệu bạn có  *cần* cách ly đối tượng thuê ở lớp này hay không. Người thuê nhà có thể xem nhật ký và số liệu của nhau không? Việc họ tự do khám phá các dịch vụ của nhau qua DNS có được chấp nhận không?  Họ có thể chia sẻ đường dẫn dữ liệu vào không?  Trả lời những câu hỏi này và những câu hỏi tương tự sẽ giúp làm rõ yêu cầu của bạn. Cuối cùng, vấn đề nằm ở mức độ tin cậy giữa những người thuê mà bạn đang lưu trữ trên nền tảng.

Một tình huống điển hình mà chúng tôi gặp phải khi trợ giúp các nhóm nền tảng là giám sát nhiều bên thuê bằng Prometheus.  Ngay từ đầu, Prometheus không hỗ trợ nhiều hình thức thuê. Số liệu được nhập và lưu trữ trong cơ sở dữ liệu chuỗi thời gian duy nhất mà bất kỳ ai có quyền truy cập vào điểm cuối HTTP Prometheus đều có thể truy cập được.  Nói cách khác, nếu phiên bản Prometheus đang lấy số liệu từ nhiều đối tượng thuê thì không có cách nào ngăn cản những đối tượng thuê khác nhau nhìn thấy dữ liệu của nhau. Để giải quyết vấn đề này, chúng tôi cần triển khai các phiên bản Prometheus riêng biệt cho mỗi đối tượng thuê. Khi tiếp cận vấn đề này, chúng tôi thường tận dụng toán tử prometheus. Như đã thảo luận trong Chương 9, prometheus-operator cho phép bạn triển khai và quản lý nhiều phiên bản Prometheus bằng cách sử dụng Định nghĩa tài nguyên tùy chỉnh.  Với khả năng này, bạn có thể cung cấp dịch vụ nền tảng giám sát có thể hỗ trợ nhiều người thuê một cách an toàn. Người thuê hoàn toàn bị cô lập vì họ nhận được một ngăn xếp giám sát chuyên dụng bao gồm Prometheus, Grafana, Alertmanager, v.v.

Tùy thuộc vào trải nghiệm người dùng mục tiêu của nền tảng, bạn có thể cho phép đối tượng thuê triển khai phiên bản Prometheus của họ bằng toán tử hoặc bạn có thể tự động tạo phiên bản khi triển khai đối tượng thuê mới.  Khi nhóm nền tảng có đủ năng lực, chúng tôi khuyên bạn nên làm điều sau vì nó loại bỏ gánh nặng cho người thuê nền tảng và cung cấp trải nghiệm người dùng được cải thiện.

Ghi nhật ký tập trung là một dịch vụ nền tảng khác mà bạn có thể triển khai với tính năng đa bên thuê. Thông thường, điều này liên quan đến việc gửi nhật ký của những người thuê khác nhau đến các cơ sở phụ trợ hoặc kho dữ liệu khác nhau. Hầu hết các công cụ chuyển tiếp nhật ký đều có tính năng định tuyến mà bạn có thể sử dụng để triển khai giải pháp nhiều bên thuê. Trong trường hợp Fluentd và Fluent Bit, bạn có thể tận dụng các tính năng định tuyến dựa trên thẻ của chúng khi định cấu hình bộ chuyển tiếp. Đoạn mã sau hiển thị cấu hình đầu ra Fluent Bit mẫu định tuyến nhật ký của Alice (Pod trong Vùng tên `alice-ns`) đến một chương trình phụ trợ và nhật ký của Bob (Pod trong Vùng tên `bob-ns`) đến một chương trình phụ trợ khác:

```
[OUTPUT]
    Name            es
    Match           kube.var.log.containers.**alice-ns**.log
    Host            alice.es.internal.cloud.example.com
    Port            ${FLUENT_ELASTICSEARCH_PORT}
    Logstash_Format On
    Replace_Dots    On
    Retry_Limit     False
```

```
[OUTPUT]
    Name            es
    Match           kube.var.log.containers.**bob-ns**.log
    Host            bob.es.internal.cloud.example.com
    Port            ${FLUENT_ELASTICSEARCH_PORT}
    Logstash_Format On
    Replace_Dots    On
    Retry_Limit     False
```

Ngoài việc cách ly nhật ký ở phần phụ trợ, bạn cũng có thể triển khai giới hạn tốc độ hoặc điều chỉnh để ngăn một đối tượng thuê chiếm dụng cơ sở hạ tầng chuyển tiếp nhật ký. Cả Fluentd và Fluent Bit đều có các plug-in mà bạn có thể sử dụng để thực thi các giới hạn đó. Cuối cùng, nếu có trường hợp sử dụng đảm bảo điều đó, bạn có thể tận dụng toán tử ghi nhật ký để hỗ trợ các trường hợp sử dụng nâng cao hơn, chẳng hạn như hiển thị cấu hình ghi nhật ký thông qua Kubernetes CRD.

Tính đa nhiệm trong lớp dịch vụ nền tảng đôi khi bị các nhóm nền tảng bỏ qua. Khi bạn xây dựng nền tảng nhiều đối tượng thuê, hãy xem xét các yêu cầu của bạn và ý nghĩa của chúng đối với các dịch vụ nền tảng mà bạn muốn cung cấp.  Trong một số trường hợp, nó có thể đưa ra các quyết định liên quan đến các phương pháp tiếp cận và công cụ cơ bản cho nền tảng của bạn. **Tóm tắt** Thuê khối lượng công việc là mối quan tâm quan trọng mà bạn phải cân nhắc khi xây dựng nền tảng trên Kubernetes.  Một mặt, bạn có thể vận hành các cụm đối tượng thuê đơn cho từng đối tượng thuê nền tảng của mình.  Mặc dù cách tiếp cận này khả thi nhưng chúng tôi đã thảo luận về những nhược điểm của nó, bao gồm cả chi phí về tài nguyên và quản lý.  Giải pháp thay thế là các cụm nhiều đối tượng thuê, trong đó các đối tượng thuê chia sẻ mặt phẳng điều khiển, mặt phẳng khối lượng công việc và các dịch vụ nền tảng của cụm. Khi lưu trữ nhiều đối tượng thuê trên cùng một cụm, bạn phải đảm bảo cách ly đối tượng thuê sao cho các đối tượng thuê không thể ảnh hưởng tiêu cực lẫn nhau.  Chúng ta đã thảo luận về Không gian tên Kubernetes làm nền tảng để chúng ta có thể xây dựng sự cô lập. Sau đó, chúng tôi đã thảo luận về nhiều cơ chế cách ly có sẵn trong Kubernetes cho phép bạn xây dựng một nền tảng nhiều đối tượng thuê.  Các cơ chế này có sẵn ở các lớp khác nhau, chủ yếu là mặt phẳng điều khiển, mặt phẳng khối lượng công việc và các dịch vụ nền tảng.

Các cơ chế cách ly mặt phẳng điều khiển bao gồm RBAC để kiểm soát những gì đối tượng thuê có thể làm, hạn ngạch tài nguyên để phân chia tài nguyên cụm và webhook tuyển sinh để thực thi chính sách. Trên mặt phẳng khối lượng công việc, bạn có thể tách biệt đối tượng thuê bằng cách sử dụng Yêu cầu và giới hạn tài nguyên để đảm bảo chia sẻ công bằng tài nguyên nút, Chính sách mạng để phân đoạn mạng Pod và Chính sách bảo mật của Pod để hạn chế khả năng của Pod. Cuối cùng, khi nói đến các dịch vụ nền tảng, bạn có thể tận dụng các công nghệ khác nhau để triển khai các dịch vụ dành cho nhiều đối tượng thuê.  Chúng tôi đã khám phá tính năng giám sát và ghi nhật ký tập trung dưới dạng dịch vụ nền tảng mẫu mà bạn có thể xây dựng để hỗ trợ nhiều đối tượng thuê.

